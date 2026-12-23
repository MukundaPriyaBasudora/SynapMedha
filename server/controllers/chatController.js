
const mongoose = require("mongoose");

const Chat = require("../models/Chat");
const Message = require("../models/Message");
const TeamPosting = require("../models/TeamPosting");
const TeamMembership = require("../models/TeamMembership");
const MockInvitation = require("../models/MockInvitation");

// Check whether the logged-in user can access a chat
const getAuthorizedChat = async (chatId, userId) => {
    if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return { error: "Invalid chat ID", status: 400 };
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
        return { error: "Chat not found", status: 404 };
    }

    if (chat.type === "personal") {
        const isParticipant = chat.participants.some(
            participant => participant.toString() === userId.toString()
        );

        if (!isParticipant) {
            return { error: "You are not authorized to access this chat", status: 403 };
        }
    }

    if (chat.type === "team") {
        const posting = await TeamPosting.findById(chat.teamPosting);

        if (!posting) {
            return { error: "Team posting not found", status: 404 };
        }

        const isOwner = posting.owner.toString() === userId.toString();

        const membership = await TeamMembership.findOne({
            teamPosting: posting._id,
            user: userId,
            status: "active"
        });

        if (!isOwner && !membership) {
            return { error: "You are not an active member of this team", status: 403 };
        }

        // Keep participants synchronized with active team membership
        const activeMembers = await TeamMembership.find({
            teamPosting: posting._id,
            status: "active"
        }).distinct("user");

        const participants = [
            posting.owner,
            ...activeMembers
        ];

        chat.participants = [
            ...new Map(
                participants.map(id => [id.toString(), id])
            ).values()
        ];

        await chat.save();
    }

    return { chat };
};


// Get all chats belonging to the logged-in user
const getMyChats = async (req, res) => {
    try {
        const userId = req.user.id;

        const chats = await Chat.find({
            participants: userId
        })
            .populate("participants", "name profilePicture")
            .populate({
                path: "lastMessage",
                populate: {
                    path: "sender",
                    select: "name"
                }
            })
            .sort({ updatedAt: -1 });

        const result = await Promise.all(
            chats.map(async chat => {
                // Confirm current access to team chats
                if (chat.type === "team") {
                    const posting = await TeamPosting.findById(chat.teamPosting);

                    if (!posting) return null;

                    const isOwner =
                        posting.owner.toString() === userId.toString();

                    const membership = await TeamMembership.findOne({
                        teamPosting: posting._id,
                        user: userId,
                        status: "active"
                    });

                    if (!isOwner && !membership) return null;
                }

                const unreadCount = await Message.countDocuments({
                    chat: chat._id,
                    sender: { $ne: userId },
                    readBy: { $ne: userId }
                });

                return {
                    ...chat.toObject(),
                    unreadCount
                };
            })
        );

        res.status(200).json({
            success: true,
            chats: result.filter(Boolean)
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get or create a team chat
const getOrCreateTeamChat = async (req, res) => {
    try {
        const { teamPostingId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(teamPostingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid team posting ID"
            });
        }

        const posting = await TeamPosting.findById(teamPostingId);

        if (!posting) {
            return res.status(404).json({
                success: false,
                message: "Team posting not found"
            });
        }

        const isOwner = posting.owner.toString() === userId.toString();

        const membership = await TeamMembership.findOne({
            teamPosting: teamPostingId,
            user: userId,
            status: "active"
        });

        if (!isOwner && !membership) {
            return res.status(403).json({
                success: false,
                message: "Only the team owner and accepted members can access this chat"
            });
        }

        const activeMembers = await TeamMembership.find({
            teamPosting: teamPostingId,
            status: "active"
        }).distinct("user");

        const participants = [
            posting.owner,
            ...activeMembers
        ];

        const uniqueParticipants = [
            ...new Map(
                participants.map(id => [id.toString(), id])
            ).values()
        ];

        let chat = await Chat.findOne({
            type: "team",
            teamPosting: teamPostingId
        });

        if (!chat) {
            chat = await Chat.create({
                type: "team",
                teamPosting: teamPostingId,
                participants: uniqueParticipants
            });
        } else {
            chat.participants = uniqueParticipants;
            await chat.save();
        }

        res.status(200).json({
            success: true,
            message: "Team chat ready",
            chat
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get or create a personal chat
const getOrCreatePersonalChat = async (req, res) => {
    try {
        const { otherUserId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (otherUserId === userId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot start a chat with yourself"
            });
        }

        // A personal chat is allowed only after an accepted MockIt invitation
        const acceptedInvitation = await MockInvitation.findOne({
            status: "accepted",
            $or: [
                { sender: userId, receiver: otherUserId },
                { sender: otherUserId, receiver: userId }
            ]
        });

        if (!acceptedInvitation) {
            return res.status(403).json({
                success: false,
                message: "You can start a personal chat after accepting a MockIt invitation"
            });
        }

        const participants = [
            new mongoose.Types.ObjectId(userId),
            new mongoose.Types.ObjectId(otherUserId)
        ];

        let chat = await Chat.findOne({
            type: "personal",
            participants: { $all: participants, $size: 2 }
        });

        if (!chat) {
            chat = await Chat.create({
                type: "personal",
                participants
            });
        }

        res.status(200).json({
            success: true,
            message: "Personal chat ready",
            chat
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get messages in a chat
const getMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user.id;

        const result = await getAuthorizedChat(chatId, userId);

        if (result.error) {
            return res.status(result.status).json({
                success: false,
                message: result.error
            });
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = 50;
        const skip = (page - 1) * limit;

        const messages = await Message.find({
            chat: chatId
        })
            .populate("sender", "name profilePicture")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            success: true,
            messages: messages.reverse(),
            page,
            hasMore: skip + messages.length <
                await Message.countDocuments({ chat: chatId })
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Send a message
const sendMessage = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { content } = req.body;
        const userId = req.user.id;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message cannot be empty"
            });
        }

        if (content.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 2000 characters"
            });
        }

        const result = await getAuthorizedChat(chatId, userId);

        if (result.error) {
            return res.status(result.status).json({
                success: false,
                message: result.error
            });
        }

        const message = await Message.create({
            chat: chatId,
            sender: userId,
            content: content.trim(),
            readBy: [userId]
        });

        // Update the chat's latest message
        await Chat.findByIdAndUpdate(chatId, {
            lastMessage: message._id,
            updatedAt: new Date()
        });

        await message.populate("sender", "name profilePicture");

        res.status(201).json({
            success: true,
            message: "Message sent successfully",
            newMessage: message
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Mark messages as read
const markChatAsRead = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user.id;

        const result = await getAuthorizedChat(chatId, userId);

        if (result.error) {
            return res.status(result.status).json({
                success: false,
                message: result.error
            });
        }

        await Message.updateMany(
            {
                chat: chatId,
                sender: { $ne: userId },
                readBy: { $ne: userId }
            },
            {
                $addToSet: { readBy: userId }
            }
        );

        res.status(200).json({
            success: true,
            message: "Messages marked as read"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getMyChats,
    getOrCreateTeamChat,
    getOrCreatePersonalChat,
    getMessages,
    sendMessage,
    markChatAsRead
};

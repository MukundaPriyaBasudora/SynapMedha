
const MockAvailability = require("../models/MockAvailability");
const MockInvitation = require("../models/MockInvitation");
const mongoose = require("mongoose");
// 1. Create a mock interview availability
const createAvailability = async (req, res) => {
    try {
        const { date, startTime, endTime } = req.body;

        if (!date || !startTime || !endTime) {
            return res.status(400).json({
                message: "Date, start time and end time are required"
            });
        }

        const selectedDate = new Date(date);

        if (Number.isNaN(selectedDate.getTime())) {
            return res.status(400).json({
                message: "Invalid date"
            });
        }

        if (selectedDate < new Date()) {
            return res.status(400).json({
                message: "Availability must be in the future"
            });
        }

        const availability = await MockAvailability.create({
            user: req.user.id,
            date: selectedDate,
            startTime,
            endTime
        });

        return res.status(201).json({
            message: "Mock interview availability created successfully",
            availability
        });

    } catch (error) {
        console.error("Create availability error:", error);

        return res.status(500).json({
            message: "Error creating availability"
        });
    }
};


// 2. Get all available slots created by other students
const getAvailableSlots = async (req, res) => {
    try {
        const availabilities = await MockAvailability.find({
            user: { $ne: req.user.id },
            status: "available",
            date: { $gte: new Date() }
        })
            .populate("user", "name profilePicture skills bio")
            .sort({ date: 1, startTime: 1 });

        return res.status(200).json({
            availabilities
        });

    } catch (error) {
        console.error("Get available slots error:", error);

        return res.status(500).json({
            message: "Error fetching available slots"
        });
    }
};


// 3. Get the logged-in student's own slots
const getMyAvailabilities = async (req, res) => {
    try {
        const availabilities = await MockAvailability.find({
            user: req.user.id
        })
            .sort({ date: 1, startTime: 1 });

        return res.status(200).json({
            availabilities
        });

    } catch (error) {
        console.error("Get my availabilities error:", error);

        return res.status(500).json({
            message: "Error fetching your availabilities"
        });
    }
};


// 4. Cancel an availability
const cancelAvailability = async (req, res) => {
    try {
        const { availabilityId } = req.params;

        const availability = await MockAvailability.findOne({
            _id: availabilityId,
            user: req.user.id
        });

        if (!availability) {
            return res.status(404).json({
                message: "Availability not found"
            });
        }

        if (availability.status !== "available") {
            return res.status(400).json({
                message: "Only available slots can be cancelled"
            });
        }

        availability.status = "cancelled";
        await availability.save();

        return res.status(200).json({
            message: "Availability cancelled successfully",
            availability
        });

    } catch (error) {
        console.error("Cancel availability error:", error);

        return res.status(500).json({
            message: "Error cancelling availability"
        });
    }
};

// 5. Send a mock interview invitation
const sendInvitation = async (req, res) => {
    try {
        const { availabilityId, message } = req.body;

        if (!availabilityId || !mongoose.Types.ObjectId.isValid(availabilityId)) {
            return res.status(400).json({
                message: "Valid availability ID is required"
            });
        }

        if (message && message.trim().split(/\s+/).length > 100) {
            return res.status(400).json({
                message: "Invitation message cannot exceed 100 words"
            });
        }

        const availability = await MockAvailability.findOne({
            _id: availabilityId,
            status: "available",
            date: { $gte: new Date() }
        });

        if (!availability) {
            return res.status(404).json({
                message: "This availability is no longer available"
            });
        }

        if (String(availability.user) === String(req.user.id)) {
            return res.status(400).json({
                message: "You cannot invite yourself"
            });
        }

        const existingInvitation = await MockInvitation.findOne({
            sender: req.user.id,
            receiver: availability.user,
            availability: availabilityId,
            status: "pending"
        });

        if (existingInvitation) {
            return res.status(409).json({
                message: "You have already invited this student"
            });
        }

        const invitation = await MockInvitation.create({
            sender: req.user.id,
            receiver: availability.user,
            availability: availabilityId,
            message: message || ""
        });

        return res.status(201).json({
            message: "Mock interview invitation sent successfully",
            invitation
        });

    } catch (error) {
        console.error("Send invitation error:", error);

        return res.status(500).json({
            message: "Error sending invitation"
        });
    }
};


// 6. Get invitations received
const getReceivedInvitations = async (req, res) => {
    try {
        const invitations = await MockInvitation.find({
            receiver: req.user.id
        })
            .populate("sender", "name profilePicture skills bio")
            .populate({
                path: "availability",
                select: "date startTime endTime status"
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({ invitations });

    } catch (error) {
        console.error("Get received invitations error:", error);

        return res.status(500).json({
            message: "Error fetching received invitations"
        });
    }
};


// 7. Get invitations sent
const getSentInvitations = async (req, res) => {
    try {
        const invitations = await MockInvitation.find({
            sender: req.user.id
        })
            .populate("receiver", "name profilePicture skills bio")
            .populate({
                path: "availability",
                select: "date startTime endTime status"
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({ invitations });

    } catch (error) {
        console.error("Get sent invitations error:", error);

        return res.status(500).json({
            message: "Error fetching sent invitations"
        });
    }
};


// 8. Accept or reject an invitation
const respondToInvitation = async (req, res) => {
    try {
        const { invitationId } = req.params;
        const { decision } = req.body;

        if (!["accepted", "rejected"].includes(decision)) {
            return res.status(400).json({
                message: "Decision must be accepted or rejected"
            });
        }

        const invitation = await MockInvitation.findOne({
            _id: invitationId,
            receiver: req.user.id,
            status: "pending"
        });

        if (!invitation) {
            return res.status(404).json({
                message: "Pending invitation not found"
            });
        }

        if (decision === "accepted") {
            const availability = await MockAvailability.findOneAndUpdate(
                {
                    _id: invitation.availability,
                    user: req.user.id,
                    status: "available",
                    date: { $gte: new Date() }
                },
                {
                    $set: { status: "booked" }
                },
                { new: true }
            );

            if (!availability) {
                return res.status(409).json({
                    message: "This time slot is no longer available"
                });
            }
        }

        invitation.status = decision;
        invitation.respondedAt = new Date();

        await invitation.save();

        return res.status(200).json({
            message: `Invitation ${decision} successfully`,
            invitation
        });

    } catch (error) {
        console.error("Respond to invitation error:", error);

        return res.status(500).json({
            message: "Error responding to invitation"
        });
    }
};


// 9. Share a meeting link
const updateMeetingLink = async (req, res) => {
    try {
        const { invitationId } = req.params;
        const { meetingLink } = req.body;

        if (!meetingLink || !/^https?:\/\/\S+$/i.test(meetingLink)) {
            return res.status(400).json({
                message: "Please provide a valid meeting URL"
            });
        }

        const invitation = await MockInvitation.findOne({
            _id: invitationId,
            status: "accepted",
            $or: [
                { sender: req.user.id },
                { receiver: req.user.id }
            ]
        });

        if (!invitation) {
            return res.status(404).json({
                message: "Accepted invitation not found"
            });
        }

        invitation.meetingLink = meetingLink.trim();
        await invitation.save();

        return res.status(200).json({
            message: "Meeting link updated successfully",
            invitation
        });

    } catch (error) {
        console.error("Update meeting link error:", error);

        return res.status(500).json({
            message: "Error updating meeting link"
        });
    }
};


module.exports = {
    createAvailability,
    getAvailableSlots,
    getMyAvailabilities,
    cancelAvailability,
    sendInvitation,
    getReceivedInvitations,
    getSentInvitations,
    respondToInvitation,
    updateMeetingLink
};

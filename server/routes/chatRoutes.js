
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getMyChats,
    getOrCreateTeamChat,
    getOrCreatePersonalChat,
    getMessages,
    sendMessage,
    markChatAsRead
} = require("../controllers/chatController");

// All chat routes require authentication
router.use(authMiddleware);

// Get all my chats
router.get("/", getMyChats);

// Get or create team chat
router.get("/team/:teamPostingId", getOrCreateTeamChat);

// Get or create personal chat
router.post("/personal/:otherUserId", getOrCreatePersonalChat);

// Get messages
router.get("/:chatId/messages", getMessages);

// Send message
router.post("/:chatId/messages", sendMessage);

// Mark messages as read
router.put("/:chatId/read", markChatAsRead);

module.exports = router;


const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createAvailability,
    getAvailableSlots,
    getMyAvailabilities,
    cancelAvailability,
    sendInvitation,
    getReceivedInvitations,
    getSentInvitations,
    respondToInvitation,
    updateMeetingLink
} = require("../controllers/mockController");

// Availability routes
router.post("/availability", authMiddleware, createAvailability);

router.get("/availability", authMiddleware, getAvailableSlots);

router.get("/my-availability", authMiddleware, getMyAvailabilities);

router.put(
    "/availability/:availabilityId/cancel",
    authMiddleware,
    cancelAvailability
);

// Invitation routes
router.post("/invitations", authMiddleware, sendInvitation);

router.get(
    "/invitations/received",
    authMiddleware,
    getReceivedInvitations
);

router.get(
    "/invitations/sent",
    authMiddleware,
    getSentInvitations
);

router.put(
    "/invitations/:invitationId/respond",
    authMiddleware,
    respondToInvitation
);

router.put(
    "/invitations/:invitationId/meeting-link",
    authMiddleware,
    updateMeetingLink
);

module.exports = router;

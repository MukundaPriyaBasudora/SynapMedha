const express = require("express");
const router = express.Router();

const { createTeamPosting ,getTeamPostingsByEvent,getMyTeamPostings,applyToTeam,getTeamApplications,acceptTeamApplication
    ,rejectTeamApplication
} = require("../controllers/teamController");
const protect = require("../middleware/authMiddleware");
router.post("/", protect, createTeamPosting);
router.get("/event/:eventId", protect, getTeamPostingsByEvent);
router.get("/my-postings", protect, getMyTeamPostings);
router.post("/:teamPostingId/apply", protect, applyToTeam);
router.get("/:teamPostingId/applications", protect, getTeamApplications);
router.put(
    "/:teamPostingId/applications/:applicationId/accept",
    protect,
    acceptTeamApplication
);
router.put(
    "/:teamPostingId/applications/:applicationId/reject",
    protect,
    rejectTeamApplication
);
module.exports = router;
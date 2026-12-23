
const express = require("express");
const protect = require("../middleware/authMiddleware");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile,
    getPublicProfile,
    updateProfile,
    changePassword,
    logoutUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authControllers");

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/profile", protect, getProfile);
router.get("/public-profile/:userId", protect, getPublicProfile);

router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

router.post("/logout", protect, logoutUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;

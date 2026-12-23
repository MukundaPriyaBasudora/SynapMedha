const User=require("../models/User")
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
//registering usser.

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
            message: "Please fill all fields"
         });
         
        }
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
            message: "User already exists"
        });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
               name,
               email,
               password: hashedPassword
             });
        res.status(201).json({
           message: "User registered successfully",
            user: {
                 id: user._id,
                 name: user.name,
                 email: user.email
              }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
          return res.status(400).json({
            message: "Please enter email and password"
            });
        }

         const user = await User.findOne({ email });

        if (!user) {
           return res.status(400).json({
           message: "Invalid email or password"
           });
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password);

       if (!isPasswordMatch) {
           return res.status(400).json({
           message: "Invalid email or password"
       });
      }
      const token = jwt.sign(
      {
         id: user._id,
         tokenVersion: user.tokenVersion
      },
        process.env.JWT_SECRET,
       { expiresIn: "7d" }
      );
      res.status(200).json({
          message: "Login successful",
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email
          }
      });

    } catch (error) {
       console.error("Login Error:", error);
        res.status(500).json({
        message: "Server error"
        });
    }
};

const getPublicProfile = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(userId).select(
            "name profilePicture bio collegeName resumeLink skills interests github linkedin"
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Public profile fetched successfully",
            user
        });

    } catch (error) {
        console.error("Get Public Profile Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .select("-password -resetPasswordToken -resetPasswordExpires -tokenVersion");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profilePicture: user.profilePicture,
                bio: user.bio,
                collegeName: user.collegeName,
                resumeLink: user.resumeLink,
                skills: user.skills,
                interests: user.interests,
                github: user.github,
                linkedin: user.linkedin,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Get Profile Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


const updateProfile = async (req, res) => {
    try {
        const {
            name,
            profilePicture,
            bio,
            collegeName,
            resumeLink,
            skills,
            interests,
            github,
            linkedin
        } = req.body;

        const updatedFields = {};

        // Validate name
        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    message: "Name cannot be empty"
                });
            }

            updatedFields.name = name.trim();
        }

        // Profile picture
        if (profilePicture !== undefined) {
            updatedFields.profilePicture = profilePicture;
        }

        // Validate bio
        if (bio !== undefined) {
            if (bio.length > 300) {
                return res.status(400).json({
                    message: "Bio cannot exceed 300 characters"
                });
            }

            updatedFields.bio = bio;
        }

        // College name
        if (collegeName !== undefined) {
            updatedFields.collegeName = collegeName.trim();
        }

        // Resume link
        if (resumeLink !== undefined) {
            if (resumeLink.trim() !== "") {
                try {
                    const url = new URL(resumeLink);

                    if (!["http:", "https:"].includes(url.protocol)) {
                        throw new Error("Invalid protocol");
                    }
                } catch (error) {
                    return res.status(400).json({
                        message: "Please provide a valid resume URL"
                    });
                }
            }

            updatedFields.resumeLink = resumeLink.trim();
        }

        // Validate skills
        if (skills !== undefined) {
            if (!Array.isArray(skills)) {
                return res.status(400).json({
                    message: "Skills must be an array"
                });
            }

            updatedFields.skills = skills;
        }

        // Validate interests
        if (interests !== undefined) {
            if (!Array.isArray(interests)) {
                return res.status(400).json({
                    message: "Interests must be an array"
                });
            }

            updatedFields.interests = interests;
        }

        // GitHub and LinkedIn
        if (github !== undefined) {
            updatedFields.github = github;
        }

        if (linkedin !== undefined) {
            updatedFields.linkedin = linkedin;
        }

        if (Object.keys(updatedFields).length === 0) {
            return res.status(400).json({
                message: "No profile fields provided"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updatedFields },
            {
                new: true,
                runValidators: true
            }
        ).select("-password -resetPasswordToken -resetPasswordExpires -tokenVersion");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Please provide current and new passwords"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isPasswordMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const logoutUser = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user.id, {
            $inc: { tokenVersion: 1 }
        });

        res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please provide your email"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Generate a secure random reset token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash the token before storing it in MongoDB
        user.resetPasswordToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Set token expiry to 15 minutes
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        res.status(200).json({
            message: "Password reset token generated successfully",
            resetToken: resetToken
        });

    } catch (error) {
        console.error("Forgot Password Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const resetPassword = async (req, res) => {
    try {
        const { resetToken, newPassword } = req.body;

        if (!resetToken || !newPassword) {
            return res.status(400).json({
                message: "Please provide reset token and new password"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Hash the token received from the client
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Find user with matching token that hasn't expired
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        // Hash and update the new password
        user.password = await bcrypt.hash(newPassword, 10);

        // Remove reset token so it cannot be reused
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        // Invalidate previously issued login tokens
        user.tokenVersion += 1;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully. Please log in again."
        });

    } catch (error) {
        console.error("Reset Password Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
module.exports = {
    registerUser,
    loginUser,
    getProfile,
    getPublicProfile,
    updateProfile,
    changePassword,
    logoutUser,
    forgotPassword,
    resetPassword
};
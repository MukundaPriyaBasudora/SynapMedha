
const mongoose = require("mongoose");

const teamApplicationSchema = new mongoose.Schema(
    {
        teamPosting: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TeamPosting",
            required: true
        },

        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        selectedRole: {
            type: String,
            trim: true,
            default: ""
        },

        message: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected", "withdrawn"],
            default: "pending"
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent the same student from applying twice to the same posting.
teamApplicationSchema.index(
    { teamPosting: 1, applicant: 1 },
    { unique: true }
);

const TeamApplication = mongoose.model(
    "TeamApplication",
    teamApplicationSchema
);

module.exports = TeamApplication;

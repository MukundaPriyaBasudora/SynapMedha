
const mongoose = require("mongoose");

const teamMembershipSchema = new mongoose.Schema(
    {
        teamPosting: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TeamPosting",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TeamApplication",
            required: true
        },

        role: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["active", "removed"],
            default: "active"
        },

        joinedAt: {
            type: Date,
            default: Date.now
        },

        removedAt: {
            type: Date,
            default: null
        },

        removedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true
    }
);

teamMembershipSchema.index(
    { teamPosting: 1, user: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "active"
        }
    }
);


const TeamMembership = mongoose.model(
    "TeamMembership",
    teamMembershipSchema
);

module.exports = TeamMembership;

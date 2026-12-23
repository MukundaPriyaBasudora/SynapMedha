
const mongoose = require("mongoose");

const mockInvitationSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        availability: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MockAvailability",
            required: true
        },

        message: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        },

        meetingLink: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected", "cancelled"],
            default: "pending"
        },

        respondedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

mockInvitationSchema.pre("validate", function () {
    if (this.sender && this.receiver && this.sender.equals(this.receiver)) {
        this.invalidate(
            "receiver",
            "You cannot send a mock interview invitation to yourself"
        );
    }
});

const MockInvitation = mongoose.model(
    "MockInvitation",
    mockInvitationSchema
);

module.exports = MockInvitation;

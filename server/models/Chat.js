
const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["team", "personal"],
            required: true
        },

        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            }
        ],

        teamPosting: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TeamPosting",
            default: null
        },

        mockInvitation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MockInvitation",
            default: null
        },

        lastMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;

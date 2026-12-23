
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        eventLink: {
            type: String,
            required: true,
            trim: true
        },

        normalizedName: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        normalizedLink: {
            type: String,
            required: true,
            trim: true,
            unique: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Event = mongoose.model("Event", eventSchema);

module.exports = Event;

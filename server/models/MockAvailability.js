
const mongoose = require("mongoose");

const mockAvailabilitySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true
        },

        endTime: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["available", "booked", "cancelled"],
            default: "available"
        }
    },
    {
        timestamps: true
    }
);


mockAvailabilitySchema.pre("validate", function () {
    if (this.startTime >= this.endTime) {
        this.invalidate(
            "endTime",
            "End time must be later than start time"
        );
    }

});

const MockAvailability = mongoose.model(
    "MockAvailability",
    mockAvailabilitySchema
);

module.exports = MockAvailability;

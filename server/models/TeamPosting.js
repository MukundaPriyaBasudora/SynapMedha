
const mongoose = require("mongoose");

const teamPostingSchema = new mongoose.Schema(
    {
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            enum: ["intracollege", "intercollege", "off-campus"],
            required: true
        },

        totalRequired: {
            type: Number,
            required: true,
            min: 1
        },

        availableSlots: {
            type: Number,
            required: true,
            min: 0
        },

        roles: [
            {
                name: {
                    type: String,
                    trim: true
                },

                description: {
                    type: String,
                    trim: true
                },

                totalSlots: {
                    type: Number,
                    min: 1
                },

                availableSlots: {
                    type: Number,
                    min: 0
                }
            }
        ],

        locationType: {
            type: String,
            enum: ["virtual", "physical"],
            required: true
        },

        location: {
            type: String,
            trim: true,
            default: ""
        },

        remarks: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        status: {
            type: String,
            enum: ["open", "filled", "closed"],
            default: "open"
        }
    },
    {
        timestamps: true
    }
);

teamPostingSchema.pre("validate", function () {
    if (this.availableSlots > this.totalRequired) {
        this.invalidate(
            "availableSlots",
            "Available slots cannot exceed total required members"
        );
    }
});


const TeamPosting = mongoose.model("TeamPosting", teamPostingSchema);

module.exports = TeamPosting;

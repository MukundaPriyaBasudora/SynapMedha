
const Event = require("../models/Event");
const TeamPosting = require("../models/TeamPosting");
const User = require("../models/User");
const createEvent = async (req, res) => {
    try {
        const { name, eventLink } = req.body;

        // 1. Validate required fields
        if (!name || !eventLink) {
            return res.status(400).json({
                message: "Event name and event link are required"
            });
        }

        // 2. Normalize event details
        const normalizedName = name.trim().toLowerCase();
        const normalizedLink = eventLink.trim().toLowerCase();

        // 3. Check whether the event already exists
        const existingEvent = await Event.findOne({
            normalizedLink
        });

        if (existingEvent) {
            return res.status(200).json({
                message: "Event already exists. Reusing existing event.",
                event: existingEvent
            });
        }

        // 4. Create a new event
        const event = await Event.create({
            name: name.trim(),
            eventLink: eventLink.trim(),
            normalizedName,
            normalizedLink,
            createdBy: req.user.id
        });

        return res.status(201).json({
            message: "Event created successfully",
            event
        });

    } catch (error) {
        // Handle duplicate-key errors
        if (error.code === 11000) {
            const existingEvent = await Event.findOne({
                normalizedLink: req.body.eventLink.trim().toLowerCase()
            });

            if (existingEvent) {
                return res.status(200).json({
                    message: "Event already exists. Reusing existing event.",
                    event: existingEvent
                });
            }
        }

        return res.status(500).json({
            message: "Error creating event",
            error: error.message
        });
    }
};
const getEvents = async (req, res) => {
    try {
        const { category } = req.query;

        const allowedCategories = [
            "intracollege",
            "intercollege",
            "off-campus"
        ];

        if (category && !allowedCategories.includes(category.toLowerCase())) {
            return res.status(400).json({
                message: "Invalid category"
            });
        }

        const postingFilter = {
            status: "open",
            availableSlots: { $gt: 0 }
        };

        if (category) {
            postingFilter.category = category.toLowerCase();
        }

        // Intracollege: only show postings from the user's college
        if (category?.toLowerCase() === "intracollege") {

            const currentUser = await User.findById(req.user.id)
                .select("collegeName");

            if (!currentUser) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            const collegeName = currentUser.collegeName?.trim();

            if (!collegeName) {
                return res.status(400).json({
                    message: "Please add your college name to your profile"
                });
            }

            // Find all students belonging to the same college
            const collegeUsers = await User.find({
                collegeName: collegeName
            })
                .collation({ locale: "en", strength: 2 })
                .select("_id");

            const collegeUserIds = collegeUsers.map(user => user._id);

            postingFilter.owner = {
                $in: collegeUserIds
            };
        }

        // Get unique event IDs from matching team postings
        const eventIds = await TeamPosting.distinct(
            "event",
            postingFilter
        );

        // Fetch each event only once
        const events = await Event.find({
            _id: { $in: eventIds }
        });

        return res.status(200).json({
            count: events.length,
            events
        });

    } catch (error) {
        console.error("Get events error:", error);

        return res.status(500).json({
            message: "Error fetching events",
            error: error.message
        });
    }
};

module.exports = { createEvent,getEvents};

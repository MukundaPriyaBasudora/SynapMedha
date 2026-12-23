
const Event = require("../models/Event");
const TeamPosting = require("../models/TeamPosting");
const TeamApplication = require("../models/TeamApplication");
const TeamMembership = require("../models/TeamMembership");
const mongoose = require("mongoose");
const createTeamPosting = async (req, res) => {
    try {
        // 1. Extract form data
        const {
            eventName,
            eventLink,
            category,
            totalRequired,
            roles,
            locationType,
            location,
            remarks
        } = req.body;

        // 2. Check required fields
        if (!eventName || !eventLink || !category || !totalRequired || !locationType) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        // 3. Validate category and location type
        const allowedCategories = [
            "intracollege",
            "intercollege",
            "off-campus"
        ];

        const allowedLocationTypes = [
            "virtual",
            "physical"
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid recruitment category"
            });
        }

        if (!allowedLocationTypes.includes(locationType)) {
            return res.status(400).json({
                message: "Invalid location type"
            });
        }

        // 4. Validate total required members
        const totalRequiredNumber = Number(totalRequired);

        if (
            !Number.isInteger(totalRequiredNumber) ||
            totalRequiredNumber < 1
        ) {
            return res.status(400).json({
                message: "Total required members must be a positive whole number"
            });
        }

        // 5. Validate event details
        if (
            typeof eventName !== "string" ||
            typeof eventLink !== "string" ||
            !eventName.trim() ||
            !eventLink.trim()
        ) {
            return res.status(400).json({
                message: "Event name and event link must be valid"
            });
        }

        // 6. Validate remarks (maximum 50 words)
        if (remarks != null && typeof remarks !== "string") {
            return res.status(400).json({
                message: "Remarks must be text"
            });
        }

        const trimmedRemarks = (remarks || "").trim();

        const wordCount = trimmedRemarks
            ? trimmedRemarks.split(/\s+/).length
            : 0;

        if (wordCount > 50) {
            return res.status(400).json({
                message: "Remarks cannot exceed 50 words"
            });
        }

        // 7. Validate roles
        if (roles !== undefined && !Array.isArray(roles)) {
            return res.status(400).json({
                message: "Roles must be provided as an array"
            });
        }

       const roleList = roles || [];

       const effectiveRoleList = roleList.length > 0
        ? roleList
       : [{
        name: "General Member",
        description: "General team member",
        totalSlots: totalRequiredNumber
        }];
        let totalRoleSlots = 0;

        for (const role of effectiveRoleList) {
            if (
                !role ||
                typeof role !== "object" ||
                Array.isArray(role) ||
                typeof role.name !== "string" ||
                !role.name.trim() ||
                !Number.isInteger(Number(role.totalSlots)) ||
                Number(role.totalSlots) < 1
            ) {
                return res.status(400).json({
                    message: "Each role must have a name and a positive whole number of slots"
                });
            }

            totalRoleSlots += Number(role.totalSlots);
        }

        if (totalRoleSlots > totalRequiredNumber) {
            return res.status(400).json({
                message: "Total role slots cannot exceed total required members"
            });
        }

        // 8. Normalize event details
        const trimmedEventName = eventName.trim();
        const trimmedEventLink = eventLink.trim();

        const normalizedName = trimmedEventName.toLowerCase();
        const normalizedLink = trimmedEventLink.toLowerCase();

        // 9. Find an existing event
        let event = await Event.findOne({
            normalizedLink
        });

        // 10. Create event if it doesn't exist
        if (!event) {
            try {
                event = await Event.create({
                    name: trimmedEventName,
                    eventLink: trimmedEventLink,
                    normalizedName,
                    normalizedLink,
                    createdBy: req.user.id
                });
            } catch (error) {
                // Handle two students creating the same event simultaneously
                if (error.code !== 11000) {
                    throw error;
                }

                event = await Event.findOne({
                    normalizedLink
                });

                if (!event) {
                    throw error;
                }
            }
        }

        // 11. Create team recruitment posting
        const teamPosting = await TeamPosting.create({
            event: event._id,
            owner: req.user.id,
            category,
            totalRequired: totalRequiredNumber,
            availableSlots: totalRequiredNumber,

            roles: effectiveRoleList.map(role => ({
                name: role.name.trim(),
                description: role.description || "",
                totalSlots: Number(role.totalSlots),
                availableSlots: Number(role.totalSlots)
            })),

            locationType,
            location: location || "",
            remarks: trimmedRemarks,
            status: "open"
        });

        // 12. Send success response
        return res.status(201).json({
            message: "Team recruitment posting created successfully",
            teamPosting
        });

    } catch (error) {
        console.error("Create team posting error:", error);

        return res.status(500).json({
            message: "Error creating team posting"
        });
    }
};
const getTeamPostingsByEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const { category } = req.query;
         
        const allowedCategories = [
             "intracollege",
             "intercollege",
             "off-campus"
         ];

        if (category && !allowedCategories.includes(category)) {
             return res.status(400).json({
             message: "Invalid category"
            });
        }
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
           return res.status(400).json({
           message: "Invalid event ID"
           });
        }
        const event = await Event.findById(eventId);

        if (!event) {
           return res.status(404).json({
           message: "Event not found"
          });
       }
       const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = 6;
        const skip = (page - 1) * limit;
        const filter = {
           event: eventId,
           status: "open",
           availableSlots: { $gt: 0 }
        };
        if (category) {
           filter.category = category;
        }
       const teamPostings = await TeamPosting.find(filter)
            .populate("owner", "name profilePicture skills")
            .populate("event", "name eventLink")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await TeamPosting.countDocuments(filter);
        const totalPages = Math.ceil(total / limit);
        return res.status(200).json({
           count: teamPostings.length,
           total,
           page,
           totalPages,
           teamPostings
       });
     
    } catch (error) {
        console.error("Get team postings error:", error);

        return res.status(500).json({
            message: "Error fetching team postings"
        });
    }
};

const getMyTeamPostings = async (req, res) => {
    try {
        const teamPostings = await TeamPosting.find({
            owner: req.user.id
        })
            .populate("event", "name eventLink")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            teamPostings
        });

    } catch (error) {
        console.error("Get my team postings error:", error);

        return res.status(500).json({
            message: "Error fetching your team postings"
        });
    }
};

const applyToTeam = async (req, res) => {
    try {
        const { teamPostingId } = req.params;
        const { selectedRole, message } = req.body;
        const applicantId = req.user.id;
        if (!mongoose.Types.ObjectId.isValid(teamPostingId)) {
            return res.status(400).json({
            message: "Invalid team posting ID"
           });
       }
       const teamPosting = await TeamPosting.findById(teamPostingId);

       if (!teamPosting) {
           return res.status(404).json({
           message: "Team posting not found"
          });
       }
       if (teamPosting.owner.toString() === applicantId.toString()) {
            return res.status(400).json({
            message: "You cannot apply to your own team"
           });
        }
        if (teamPosting.status !== "open" || teamPosting.availableSlots < 1) {
             return res.status(400).json({
             message: "This team is no longer accepting applications"
           });
        }
        if (selectedRole) {
            const role = teamPosting.roles.find(
            (item) => item.name === selectedRole
            );

        if (!role || role.availableSlots < 1) {
            return res.status(400).json({
            message: "Selected role is unavailable"
           });
        }
      } 

       if (
           message !== undefined &&
           (typeof message !== "string" || message.length > 300)
       ) {
            return res.status(400).json({
            message: "Application message must be a string with at most 300 characters"
            });
        }
        const existingApplication = await TeamApplication.findOne({
             teamPosting: teamPostingId,
             applicant: applicantId
           });
 
        if (existingApplication) {
           return res.status(409).json({
           message: "You have already applied to this team"
          });
        }     
        const application = await TeamApplication.create({
             teamPosting: teamPostingId,
             applicant: applicantId,
             selectedRole: selectedRole || "",
             message: message || ""
            });

       return res.status(201).json({
            message: "Application submitted successfully",
            application
        });
    } catch (error) {
        console.error("Apply to team error:", error);

        return res.status(500).json({
            message: "Error submitting application"
        });
    }
};
const getTeamApplications = async (req, res) => {
    try {
        const { teamPostingId } = req.params;
        const ownerId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(teamPostingId)) {
            return res.status(400).json({
                message: "Invalid team posting ID"
            });
        }

        const teamPosting = await TeamPosting.findById(teamPostingId);

        if (!teamPosting) {
            return res.status(404).json({
                message: "Team posting not found"
            });
        }

        if (teamPosting.owner.toString() !== ownerId.toString()) {
            return res.status(403).json({
                message: "Only the team owner can view applications"
            });
        }

        const applications = await TeamApplication.find({
            teamPosting: teamPostingId
        })
            .populate("applicant", "name profilePicture skills bio")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get team applications error:", error);

        return res.status(500).json({
            message: "Error fetching team applications"
        });
    }
};
const acceptTeamApplication = async (req, res) => {
    try {
        const { teamPostingId, applicationId } = req.params;
        const ownerId = req.user.id;
        if (
          !mongoose.Types.ObjectId.isValid(teamPostingId) ||
          !mongoose.Types.ObjectId.isValid(applicationId)
        ) {
          return res.status(400).json({
          message: "Invalid team posting ID or application ID"
          });
        }
        const teamPosting = await TeamPosting.findById(teamPostingId);

        if (!teamPosting) {
            return res.status(404).json({
            message: "Team posting not found"
           });
        }
        if (teamPosting.owner.toString() !== ownerId.toString()) {
           return res.status(403).json({
           message: "Only the team owner can accept applications"
          });
       }
       const application = await TeamApplication.findOne({
             _id: applicationId,
              teamPosting: teamPostingId
        });

        if (!application) {
              return res.status(404).json({
              message: "Application not found for this team"
             });
        }
        if (application.status !== "pending") {
            return res.status(400).json({
            message: "This application has already been processed"
          });
        }
        if (teamPosting.status !== "open" || teamPosting.availableSlots < 1) {
             return res.status(400).json({
             message: "This team has no available vacancies"
             });
        }
        if (application.selectedRole) {
            const role = teamPosting.roles.find(
            (item) => item.name === application.selectedRole
            );

            if (!role || role.availableSlots < 1) {
                 return res.status(400).json({
                 message: "Selected role has no available vacancies"
                });
            }
        }
        const existingMembership = await TeamMembership.findOne({
              teamPosting: teamPostingId,
              user: application.applicant,
              status: "active"
        });

        if (existingMembership) {
             return res.status(400).json({
             message: "This student is already a member of the team"
             });
        }
        const vacancyFilter = {
              _id: teamPostingId,
              status: "open",
              availableSlots: { $gt: 0 }
        };

       const vacancyUpdate = {
               $inc: { availableSlots: -1 }
       };

      if (application.selectedRole) {
             vacancyFilter.roles = {
             $elemMatch: {
                 name: application.selectedRole,
                 availableSlots: { $gt: 0 }
             }
          };

        vacancyUpdate.$inc["roles.$.availableSlots"] = -1;
       }

      const updatedTeam = await TeamPosting.findOneAndUpdate(
           vacancyFilter,
           vacancyUpdate,
           { new: true }
        );

      if (!updatedTeam) {
          return res.status(400).json({
          message: "No vacancies are available for this team or role"
        });
     }
     const membership = await TeamMembership.create({
        teamPosting: teamPostingId,
        user: application.applicant,
        application: application._id,
        role: application.selectedRole || "",
        status: "active",
        joinedAt: new Date()
      });
      application.status = "accepted";
      application.reviewedAt = new Date();

      await application.save();
      if (updatedTeam.availableSlots === 0) {
         updatedTeam.status = "filled";
         await updatedTeam.save();
      }
      return res.status(200).json({
          message: "Application accepted successfully",
          application,
          membership,
          teamPosting: updatedTeam
     });
    } catch (error) {
        console.error("Accept application error:", error);

        return res.status(500).json({
            message: "Error accepting application"
        });
    }
};
const rejectTeamApplication = async (req, res) => {
    try {
        const { teamPostingId, applicationId } = req.params;
        const ownerId = req.user.id;
        if (
          !mongoose.Types.ObjectId.isValid(teamPostingId) ||
          !mongoose.Types.ObjectId.isValid(applicationId)
         ) {
          return res.status(400).json({
            message: "Invalid team posting ID or application ID"
          });
       }
       const teamPosting = await TeamPosting.findById(teamPostingId);

       if (!teamPosting) {
         return res.status(404).json({
         message: "Team posting not found"
         });
       }
       if (teamPosting.owner.toString() !== ownerId.toString()) {
           return res.status(403).json({
            message: "Only the team owner can reject applications"
          });
      
        }
        const application = await TeamApplication.findOne({
           _id: applicationId,
           teamPosting: teamPostingId
        });

        if (!application) {
           return res.status(404).json({
           message: "Application not found for this team"
           });
        }
        if (application.status !== "pending") {
            return res.status(400).json({
            message: "This application has already been processed"
           });
       }
       application.status = "rejected";
       application.reviewedAt = new Date();

       await application.save();
       return res.status(200).json({
           message: "Application rejected successfully",
          application
         });

    } catch (error) {
        console.error("Reject application error:", error);

        return res.status(500).json({
            message: "Error rejecting application"
        });
    }
};
module.exports = {
    createTeamPosting,
    getTeamPostingsByEvent,
    getMyTeamPostings,
    applyToTeam,
    getTeamApplications,
    acceptTeamApplication,
    rejectTeamApplication
};

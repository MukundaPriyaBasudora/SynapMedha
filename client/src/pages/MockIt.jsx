
import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import { useNavigate } from "react-router-dom";
import "../App.css";

function MockIt() {
    // Navigation
    const [activeTab, setActiveTab] = useState("discover");

    // API data
    const [availabilities, setAvailabilities] = useState([]);
    const [myAvailabilities, setMyAvailabilities] = useState([]);
    const [receivedInvitations, setReceivedInvitations] = useState([]);
    const [sentInvitations, setSentInvitations] = useState([]);

    // Loading and errors
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    // Invitation form
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [invitationMessage, setInvitationMessage] = useState("");
    const [sending, setSending] = useState(false);

    // Availability form
    const [availabilityDate, setAvailabilityDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [creatingSlot, setCreatingSlot] = useState(false);

    // Invitation response
    const [responding, setResponding] = useState(null);

    // Meeting link
    const [meetingLinks, setMeetingLinks] = useState({});
    const [savingMeetingLink, setSavingMeetingLink] = useState(null);
    const navigate = useNavigate();
    // Fetch all MockIt data
    useEffect(() => {
        fetchMockData();
    }, []);

    const fetchMockData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                availableData,
                myData,
                receivedData,
                sentData
            ] = await Promise.all([
                apiRequest("/mocks/availability"),
                apiRequest("/mocks/my-availability"),
                apiRequest("/mocks/invitations/received"),
                apiRequest("/mocks/invitations/sent")
            ]);

            setAvailabilities(availableData.availabilities || []);
            setMyAvailabilities(myData.availabilities || []);
            setReceivedInvitations(receivedData.invitations || []);
            setSentInvitations(sentData.invitations || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Send invitation
    const handleSendInvitation = async (e) => {
        e.preventDefault();

        if (!selectedSlot) return;

        try {
            setSending(true);
            setActionMessage("");

            await apiRequest("/mocks/invitations", {
                method: "POST",
                body: JSON.stringify({
                    availabilityId: selectedSlot._id,
                    message: invitationMessage
                })
            });

            setActionMessage("Invitation sent successfully!");
            setSelectedSlot(null);
            setInvitationMessage("");

            await fetchMockData();

        } catch (err) {
            setActionMessage(err.message);
        } finally {
            setSending(false);
        }
    };

    // Create availability
    const handleCreateAvailability = async (e) => {
        e.preventDefault();

        if (startTime >= endTime) {
            setActionMessage("End time must be later than start time.");
            return;
        }

        try {
            setCreatingSlot(true);
            setActionMessage("");

            await apiRequest("/mocks/availability", {
                method: "POST",
                body: JSON.stringify({
                    date: availabilityDate,
                    startTime,
                    endTime
                })
            });

            setActionMessage("Availability added successfully!");

            setAvailabilityDate("");
            setStartTime("");
            setEndTime("");

            await fetchMockData();

        } catch (err) {
            setActionMessage(err.message);
        } finally {
            setCreatingSlot(false);
        }
    };

    // Cancel availability
    const handleCancelAvailability = async (availabilityId) => {
        try {
            setActionMessage("");

            await apiRequest(
                `/mocks/availability/${availabilityId}/cancel`,
                { method: "PUT" }
            );

            setActionMessage("Availability cancelled successfully!");

            await fetchMockData();

        } catch (err) {
            setActionMessage(err.message);
        }
    };

    // Accept or reject invitation
    const handleRespondToInvitation = async (invitationId, decision) => {
        try {
            setResponding(invitationId);
            setActionMessage("");

            await apiRequest(
                `/mocks/invitations/${invitationId}/respond`,
                {
                    method: "PUT",
                    body: JSON.stringify({ decision })
                }
            );

            setActionMessage(
                decision === "accepted"
                    ? "Invitation accepted successfully!"
                    : "Invitation rejected successfully!"
            );

            await fetchMockData();

        } catch (err) {
            setActionMessage(err.message);
        } finally {
            setResponding(null);
        }
    };

    // Update meeting link
    const handleUpdateMeetingLink = async (invitationId) => {
        const meetingLink = meetingLinks[invitationId]?.trim();

        if (!meetingLink) {
            setActionMessage("Please enter a meeting link.");
            return;
        }

        try {
            setSavingMeetingLink(invitationId);
            setActionMessage("");

            await apiRequest(
                `/mocks/invitations/${invitationId}/meeting-link`,
                {
                    method: "PUT",
                    body: JSON.stringify({ meetingLink })
                }
            );

            setActionMessage("Meeting link shared successfully!");

            await fetchMockData();

        } catch (err) {
            setActionMessage(err.message);
        } finally {
            setSavingMeetingLink(null);
        }
    };
    const handleOpenPersonalChat = async (otherUserId) => {
    try {
        const data = await apiRequest(`/chats/personal/${otherUserId}`, {
            method: "POST"
        });

        navigate("/chats");
    } catch (err) {
        alert(err.message || "Unable to open chat.");
    }
  };

    // Reusable invitation card
   
const renderInvitationCard = (invitation, type) => {
    const person =
        type === "received"
            ? invitation.sender
            : invitation.receiver;

    const isPending = invitation.status === "pending";

    return (
        <div className="mockit-card" key={invitation._id}>

            <div className="mockit-user">
                <div className="mockit-avatar">
                    {person?.name?.charAt(0).toUpperCase() || "S"}
                </div>

                <div>
                    <h3>{person?.name || "Student"}</h3>
                    <p>{person?.bio || "Student"}</p>
                </div>
            </div>

            {person?.skills?.length > 0 && (
                <div className="mockit-skills">
                    {person.skills.map((skill, index) => (
                        <span key={index}>{skill}</span>
                    ))}
                </div>
            )}

            <div className="mockit-slot-details">
                <p>
                    <strong>Date:</strong>{" "}
                    {invitation.availability?.date
                        ? new Date(invitation.availability.date).toLocaleDateString("en-IN")
                        : "Not available"}
                </p>

                <p>
                    <strong>Time:</strong>{" "}
                    {invitation.availability?.startTime || "--"} –{" "}
                    {invitation.availability?.endTime || "--"}
                </p>

                <p>
                    <strong>Message:</strong>{" "}
                    {invitation.message || "No message provided"}
                </p>

                <p>
                    <strong>Status:</strong>{" "}
                    <span className={`mockit-status ${invitation.status}`}>
                        {invitation.status}
                    </span>
                </p>
            </div>

            {type === "received" && isPending && (
                <div className="mockit-invitation-actions">

                    <button
                        className="primary-button"
                        disabled={responding === invitation._id}
                        onClick={() =>
                            handleRespondToInvitation(
                                invitation._id,
                                "accepted"
                            )
                        }
                    >
                        {responding === invitation._id
                            ? "Please wait..."
                            : "Accept"}
                    </button>

                    <button
                        className="secondary-button"
                        disabled={responding === invitation._id}
                        onClick={() =>
                            handleRespondToInvitation(
                                invitation._id,
                                "rejected"
                            )
                        }
                    >
                        Reject
                    </button>

                </div>
            )}

            {invitation.status === "accepted" && (
                <>
                    <div className="meeting-link-section">

                        {invitation.meetingLink ? (
                            <a
                                href={invitation.meetingLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="meeting-link"
                            >
                                Join Meeting
                            </a>
                        ) : (
                            <>
                                <label>Share Meeting Link</label>

                                <input
                                    type="url"
                                    placeholder="https://meet.google.com/..."
                                    value={meetingLinks[invitation._id] || ""}
                                    onChange={(e) =>
                                        setMeetingLinks((previous) => ({
                                            ...previous,
                                            [invitation._id]: e.target.value
                                        }))
                                    }
                                />

                                <button
                                    className="primary-button"
                                    disabled={
                                        savingMeetingLink === invitation._id
                                    }
                                    onClick={() =>
                                        handleUpdateMeetingLink(invitation._id)
                                    }
                                >
                                    {savingMeetingLink === invitation._id
                                        ? "Saving..."
                                        : "Share Meeting Link"}
                                </button>
                            </>
                        )}

                    </div>

                    <button
                        type="button"
                        className="primary-button"
                        onClick={() =>
                            handleOpenPersonalChat(person?._id)
                        }
                    >
                        Chat with {person?.name || "Student"}
                    </button>
                </>
            )}

        </div>
    );
};

    return (
        <div className="mockit-page">

            {/* HEADER */}
            <div className="page-heading">
                <div>
                    <h1>MockIt</h1>
                    <p>
                        Find peers, practise interviews, and grow together.
                    </p>
                </div>
            </div>

            {/* TABS */}
            <div className="mockit-tabs">

                <button
                    className={activeTab === "discover" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("discover");
                        setActionMessage("");
                    }}
                >
                    Find Mock Partners
                </button>

                <button
                    className={activeTab === "availability" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("availability");
                        setActionMessage("");
                    }}
                >
                    My Availability
                </button>

                <button
                    className={activeTab === "received" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("received");
                        setActionMessage("");
                    }}
                >
                    Received
                </button>

                <button
                    className={activeTab === "sent" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("sent");
                        setActionMessage("");
                    }}
                >
                    Sent
                </button>

            </div>

            {/* LOADING */}
            {loading ? (
                <p>Loading MockIt...</p>
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : (

                <div className="mockit-content">

                    {/* FIND MOCK PARTNERS */}
                    {activeTab === "discover" && (
                        <div>

                            <div className="mockit-section-heading">
                                <div>
                                    <h2>Available Mock Partners</h2>
                                    <p>
                                        Connect with students and practise together.
                                    </p>
                                </div>

                                <span>
                                    {availabilities.length} slots available
                                </span>
                            </div>

                            {availabilities.length === 0 ? (
                                <div className="mockit-empty">
                                    <h3>No available slots yet</h3>
                                    <p>
                                        Check back later for new mock interview opportunities.
                                    </p>
                                </div>
                            ) : (
                                <div className="mockit-grid">

                                    {availabilities.map((slot) => (
                                        <div
                                            className="mockit-card"
                                            key={slot._id}
                                        >

                                            <div className="mockit-user">
                                                <div className="mockit-avatar">
                                                    {slot.user?.name
                                                        ?.charAt(0)
                                                        .toUpperCase() || "S"}
                                                </div>

                                                <div>
                                                    <h3>
                                                        {slot.user?.name || "Student"}
                                                    </h3>
                                                    <p>
                                                        {slot.user?.bio || "Student"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mockit-slot-details">
                                                <p>
                                                    <strong>Date:</strong>{" "}
                                                    {new Date(slot.date).toLocaleDateString("en-IN")}
                                                </p>

                                                <p>
                                                    <strong>Time:</strong>{" "}
                                                    {slot.startTime} – {slot.endTime}
                                                </p>
                                            </div>

                                            {slot.user?.skills?.length > 0 && (
                                                <div className="mockit-skills">
                                                    {slot.user.skills.map((skill, index) => (
                                                        <span key={index}>{skill}</span>
                                                    ))}
                                                </div>
                                            )}

                                            <button
                                                className="primary-button"
                                                onClick={() => {
                                                    setSelectedSlot(slot);
                                                    setInvitationMessage("");
                                                    setActionMessage("");
                                                }}
                                            >
                                                Send Invitation
                                            </button>

                                        </div>
                                    ))}

                                </div>
                            )}
                        </div>
                    )}

                    {/* MY AVAILABILITY */}
                    {activeTab === "availability" && (
                        <div>

                            <div className="mockit-section-heading">
                                <div>
                                    <h2>My Availability</h2>
                                    <p>
                                        Let other students know when you're free for mock interviews.
                                    </p>
                                </div>
                            </div>

                            <form
                                className="availability-form"
                                onSubmit={handleCreateAvailability}
                            >
                                <h3>Add an Available Slot</h3>

                                <div className="availability-form-grid">

                                    <div>
                                        <label>Date</label>
                                        <input
                                            type="date"
                                            value={availabilityDate}
                                            min={new Date().toISOString().split("T")[0]}
                                            onChange={(e) =>
                                                setAvailabilityDate(e.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>Start Time</label>
                                        <input
                                            type="time"
                                            value={startTime}
                                            onChange={(e) =>
                                                setStartTime(e.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label>End Time</label>
                                        <input
                                            type="time"
                                            value={endTime}
                                            onChange={(e) =>
                                                setEndTime(e.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                </div>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={creatingSlot}
                                >
                                    {creatingSlot
                                        ? "Adding..."
                                        : "+ Add Availability"}
                                </button>
                            </form>

                            {actionMessage && (
                                <p className="mockit-action-message">
                                    {actionMessage}
                                </p>
                            )}

                            <h3 className="availability-list-heading">
                                Your Slots
                            </h3>

                            {myAvailabilities.length === 0 ? (
                                <div className="mockit-empty">
                                    <h3>No availability added</h3>
                                    <p>
                                        Add a time slot to let other students connect with you.
                                    </p>
                                </div>
                            ) : (
                                <div className="mockit-grid">

                                    {myAvailabilities.map((slot) => (
                                        <div
                                            className="mockit-card"
                                            key={slot._id}
                                        >

                                            <div className="mockit-slot-details">
                                                <p>
                                                    <strong>Date:</strong>{" "}
                                                    {new Date(slot.date).toLocaleDateString("en-IN")}
                                                </p>

                                                <p>
                                                    <strong>Time:</strong>{" "}
                                                    {slot.startTime} – {slot.endTime}
                                                </p>

                                                <p>
                                                    <strong>Status:</strong>{" "}
                                                    <span className={`mockit-status ${slot.status}`}>
                                                        {slot.status}
                                                    </span>
                                                </p>
                                            </div>

                                            {slot.status === "available" && (
                                                <button
                                                    className="secondary-button"
                                                    onClick={() =>
                                                        handleCancelAvailability(slot._id)
                                                    }
                                                >
                                                    Cancel Slot
                                                </button>
                                            )}

                                        </div>
                                    ))}

                                </div>
                            )}

                        </div>
                    )}

                    {/* RECEIVED INVITATIONS */}
                    {activeTab === "received" && (
                        <div>

                            <div className="mockit-section-heading">
                                <div>
                                    <h2>Received Invitations</h2>
                                    <p>
                                        Review requests from students who want to practise with you.
                                    </p>
                                </div>

                                <span>
                                    {receivedInvitations.length} invitations
                                </span>
                            </div>

                            {receivedInvitations.length === 0 ? (
                                <div className="mockit-empty">
                                    <h3>No invitations yet</h3>
                                    <p>
                                        New mock interview requests will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="mockit-grid">
                                    {receivedInvitations.map((invitation) =>
                                        renderInvitationCard(invitation, "received")
                                    )}
                                </div>
                            )}

                        </div>
                    )}

                    {/* SENT INVITATIONS */}
                    {activeTab === "sent" && (
                        <div>

                            <div className="mockit-section-heading">
                                <div>
                                    <h2>Sent Invitations</h2>
                                    <p>
                                        Track your mock interview requests and meeting details.
                                    </p>
                                </div>

                                <span>
                                    {sentInvitations.length} invitations
                                </span>
                            </div>

                            {sentInvitations.length === 0 ? (
                                <div className="mockit-empty">
                                    <h3>No invitations sent yet</h3>
                                    <p>
                                        Your sent mock interview requests will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="mockit-grid">
                                    {sentInvitations.map((invitation) =>
                                        renderInvitationCard(invitation, "sent")
                                    )}
                                </div>
                            )}

                        </div>
                    )}

                </div>
            )}

            {/* GLOBAL ACTION MESSAGE */}
            {actionMessage && activeTab !== "availability" && (
                <p className="mockit-action-message">
                    {actionMessage}
                </p>
            )}

            {/* SEND INVITATION MODAL */}
            {selectedSlot && (
                <div className="mockit-modal-overlay">

                    <div className="mockit-modal">

                        <h2>Send Mock Interview Invitation</h2>

                        <p>
                            Invite {selectedSlot.user?.name} for a mock interview.
                        </p>

                        <form onSubmit={handleSendInvitation}>

                            <label>Personal message</label>

                            <textarea
                                value={invitationMessage}
                                onChange={(e) =>
                                    setInvitationMessage(e.target.value)
                                }
                                placeholder="Introduce yourself and mention what you'd like to practise..."
                                rows="4"
                            />

                            <div className="mockit-modal-actions">

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setSelectedSlot(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={sending}
                                >
                                    {sending
                                        ? "Sending..."
                                        : "Send Invitation"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default MockIt;

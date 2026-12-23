
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import apiRequest from "../services/api";
import "../App.css";
import { useAuth } from "../context/authContext";

function EventTeams() {
    const { eventId } = useParams();
    const { user } = useAuth();
    // console.log("Logged-in user:", user);
    const [postings, setPostings] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Application form states
    const [selectedPostingId, setSelectedPostingId] = useState(null);
    const [selectedRole, setSelectedRole] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [applyError, setApplyError] = useState("");
    const [applySuccess, setApplySuccess] = useState("");

    useEffect(() => {
        const fetchPostings = async () => {
            setLoading(true);
            setError("");

            try {
                const data = await apiRequest(
                    `/teams/event/${eventId}?page=${page}`
                );

                setPostings(data.teamPostings || []);
                setTotalPages(data.totalPages || 1);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPostings();
    }, [eventId, page]);

    // Open the application form for a particular team
    const openApplicationForm = (posting) => {
        const availableRoles = posting.roles?.filter(
            (role) => role.availableSlots > 0
        ) || [];

        setSelectedPostingId(posting._id);
        setSelectedRole(availableRoles[0]?.name || "");
        setMessage("");
        setApplyError("");
        setApplySuccess("");
    };

    // Submit the application to the backend
    const handleApply = async (postingId) => {
        if (!selectedRole) {
            setApplyError("Please select an available role.");
            return;
        }

        setSubmitting(true);
        setApplyError("");
        setApplySuccess("");

        try {
            const data = await apiRequest(
                `/teams/${postingId}/apply`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        selectedRole,
                        message
                    })
                }
            );

            setApplySuccess(data.message || "Application submitted successfully!");
            setSelectedPostingId(null);
        } catch (err) {
            setApplyError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="home-page">
            <header className="home-header">
                <Link to="/" className="home-brand">
                    Synap<span>Medha</span>
                </Link>
                <Link to="/">Back to opportunities</Link>
            </header>

            <main className="home-content">
                <section className="section-heading">
                    <p className="eyebrow">FIND YOUR TEAM</p>
                    <h2>Teams looking for collaborators</h2>
                    <p>Explore open positions and find people to build with.</p>
                </section>

                {loading && (
                    <p className="page-message">Loading team postings...</p>
                )}

                {error && <p className="auth-error">{error}</p>}

                {!loading && !error && postings.length === 0 && (
                    <div className="empty-state">
                        <h3>No open teams found</h3>
                        <p>
                            There are currently no teams recruiting for this event.
                        </p>
                    </div>
                )}

                {!loading && !error && postings.length > 0 && (
                    <>
                        <div className="event-grid team-grid">
                            {postings.map((posting) => {
                                const availableRoles =
                                    posting.roles?.filter(
                                        (role) => role.availableSlots > 0
                                    ) || [];
                                    const isOwner =
                                       String(posting.owner?._id) === String(user?.id);

                                return (
                                    <article
                                        className="event-card"
                                        key={posting._id}
                                    >
                                        <p className="event-label">
                                            {posting.category}
                                        </p>

                                        <div className="team-owner-info">
                                             <h3>
                                                 {posting.owner?.name || "Student team"}
                                            </h3>

                                             {posting.owner?._id && (
                                             <Link
                                                to={`/public-profile/${posting.owner._id}`}
                                                className="view-profile-link"
                                              >
                                                  View Profile
                                              </Link>
                                            )}
                                        </div>
                                        {isOwner && (
                                          <Link to={`/teams/${posting._id}/applications`}>
                                          Manage Applications
                                          </Link>
                                        )}

                                        <p>
                                            {posting.availableSlots} of{" "}
                                            {posting.totalRequired} positions available
                                        </p>

                                        <p>
                                            <strong>Location:</strong>{" "}
                                            {posting.locationType}
                                            {posting.location
                                                ? ` — ${posting.location}`
                                                : ""}
                                        </p>

                                        <div className="role-list">
                                            <strong>Open roles</strong>

                                            {availableRoles.length > 0 ? (
                                                availableRoles.map((role, index) => (
                                                    <p key={index}>
                                                        {role.name} —{" "}
                                                        {role.availableSlots} available
                                                    </p>
                                                ))
                                            ) : (
                                                <p>No specified roles currently available.</p>
                                            )}
                                        </div>

                                        {posting.remarks && (
                                            <p className="team-remarks">
                                                {posting.remarks}
                                            </p>
                                        )}

                                        {applySuccess && (
                                            <p className="apply-success">
                                                {applySuccess}
                                            </p>
                                        )}

                                        {selectedPostingId === posting._id ? (
                                            <div className="application-form">
                                                <h3>Apply to join this team</h3>

                                                <label>Select a role</label>
                                                <select
                                                    value={selectedRole}
                                                    onChange={(e) =>
                                                        setSelectedRole(e.target.value)
                                                    }
                                                >
                                                    <option value="">
                                                        Choose an available role
                                                    </option>

                                                    {availableRoles.map((role, index) => (
                                                        <option
                                                            key={index}
                                                            value={role.name}
                                                        >
                                                            {role.name} ({role.availableSlots} available)
                                                        </option>
                                                    ))}
                                                </select>

                                                <label>Message (optional)</label>
                                                <textarea
                                                    value={message}
                                                    onChange={(e) =>
                                                        setMessage(e.target.value)
                                                    }
                                                    maxLength={300}
                                                    placeholder="Tell the team why you'd like to join..."
                                                    rows={4}
                                                />

                                                <p className="character-count">
                                                    {message.length}/300 characters
                                                </p>

                                                {applyError && (
                                                    <p className="auth-error">
                                                        {applyError}
                                                    </p>
                                                )}

                                                <button
                                                    disabled={submitting || !selectedRole}
                                                    onClick={() =>
                                                        handleApply(posting._id)
                                                    }
                                                >
                                                    {submitting
                                                        ? "Submitting..."
                                                        : "Submit application"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="cancel-application"
                                                    disabled={submitting}
                                                    onClick={() =>
                                                        setSelectedPostingId(null)
                                                    }
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                disabled={availableRoles.length === 0}
                                                onClick={() =>
                                                    openApplicationForm(posting)
                                                }
                                            >
                                                {availableRoles.length > 0
                                                    ? "Apply to join →"
                                                    : "No available roles"}
                                            </button>
                                        )}
                                    </article>
                                );
                            })}
                        </div>

                        <div className="pagination">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                Previous
                            </button>

                            <span>
                                Page {page} of {totalPages}
                            </span>

                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                            </button>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default EventTeams;

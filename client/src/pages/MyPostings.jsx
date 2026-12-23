
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiRequest from "../services/api";
import "../App.css";

function MyPostings() {
    const [postings, setPostings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [openingChat, setOpeningChat] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchMyPostings = async () => {
            try {
                const data = await apiRequest("/teams/my-postings");
                setPostings(data.teamPostings || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchMyPostings();
    }, []);

    const handleOpenChat = async (postingId) => {
        try {
            setOpeningChat(postingId);
            setError("");

            await apiRequest(`/chats/team/${postingId}`);

            navigate("/chats");
        } catch (err) {
            setError(err.message || "Unable to open team chat.");
        } finally {
            setOpeningChat(null);
        }
    };

    if (loading) {
        return <p>Loading your postings...</p>;
    }

    return (
        <div className="my-postings-page">
            <div className="page-heading">
                <div>
                    <h1>My Postings</h1>
                    <p>Manage your team recruitment activities.</p>
                </div>

                <Link to="/create-team" className="primary-button">
                    + Create Posting
                </Link>
            </div>

            {error && <p className="error-message">{error}</p>}

            {postings.length === 0 ? (
                <div className="empty-state">
                    <h3>No recruitment postings yet</h3>
                    <p>
                        Create a posting to find collaborators for your next
                        competition or hackathon.
                    </p>
                    <Link to="/create-team" className="primary-button">
                        Recruit Collaborators
                    </Link>
                </div>
            ) : (
                <div className="event-grid team-grid">
                    {postings.map((posting) => (
                        <article className="event-card" key={posting._id}>
                            <p className="event-label">
                                {posting.category}
                            </p>

                            <h3>
                                {posting.event?.name || "Untitled event"}
                            </h3>

                            <p>
                                {posting.availableSlots} of{" "}
                                {posting.totalRequired} positions available
                            </p>

                            <p>
                                <strong>Status:</strong> {posting.status}
                            </p>

                            <p>
                                <strong>Location:</strong>{" "}
                                {posting.locationType}
                                {posting.location
                                    ? ` — ${posting.location}`
                                    : ""}
                            </p>

                            <div className="posting-actions">
                                <Link
                                    to={`/teams/${posting._id}/applications`}
                                    className="primary-button"
                                >
                                    Manage Applications
                                </Link>

                                <Link
                                    to={`/events/${posting.event?._id}`}
                                    className="secondary-button"
                                >
                                    View Event
                                </Link>

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => handleOpenChat(posting._id)}
                                    disabled={openingChat === posting._id}
                                >
                                    {openingChat === posting._id
                                        ? "Opening Chat..."
                                        : "Open Team Chat"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyPostings;

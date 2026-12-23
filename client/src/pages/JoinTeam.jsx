
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";
import "../App.css";

function JoinTeam() {
    const navigate = useNavigate();

    const [category, setCategory] = useState("intracollege");
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await apiRequest(
                    `/events?category=${category}`
                );

                setEvents(data.events || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, [category]);

    const filteredEvents = events.filter((event) =>
        event.name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="join-team-page">

            <div className="page-heading">
                <div>
                    <h1>Join a Team</h1>
                    <p>Discover opportunities and find your next team.</p>
                </div>
            </div>

            <div className="join-team-controls">
                <div className="category-tabs">
                    <button
                        className={category === "intracollege" ? "active" : ""}
                        onClick={() => setCategory("intracollege")}
                    >
                        Intracollege
                    </button>

                    <button
                        className={category === "intercollege" ? "active" : ""}
                        onClick={() => setCategory("intercollege")}
                    >
                        Intercollege
                    </button>

                    <button
                        className={category === "off-campus" ? "active" : ""}
                        onClick={() => setCategory("off-campus")}
                    >
                        Off Campus
                    </button>
                </div>

                <input
                    type="text"
                    placeholder="Search events, hackathons, competitions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="join-team-search"
                />
            </div>

            {loading ? (
                <p>Loading events...</p>
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : filteredEvents.length === 0 ? (
                <div className="empty-state">
                    <h3>No events found</h3>
                    <p>Try another category or search term.</p>
                </div>
            ) : (
                <div className="event-grid">
                    {filteredEvents.map((event) => (
                        <article
                            className="event-card join-event-card"
                            key={event._id}
                            onClick={() => navigate(`/events/${event._id}`)}
                        >
                            <span className="event-label">
                                {category.replace("-", " ")}
                            </span>

                            <h3>{event.name}</h3>

                            <p>Explore teams looking for collaborators.</p>

                            <span className="join-event-link">
                                Explore Teams →
                            </span>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default JoinTeam;


import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/authContext";
import apiRequest from "../services/api";
import "../App.css";

function Home() {
    const [category, setCategory] = useState("intracollege");
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            setError("");

            try {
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

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login");
        } catch (err) {
            setError(err.message);
        }
    };

    const filteredEvents = events.filter((event) =>
        event.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="home-page">
            <header className="home-header">
                <Link to="/" className="home-brand">
                    Synap<span>Medha</span>
                </Link>

                <div className="home-user">
                   <Link to="/create-team" className="create-team-link">
                     + Recruit collaborators
                   </Link>

                   <span>{user?.name || "Student"}</span>
                   <button onClick={handleLogout}>Logout</button>
                </div>
            </header>

            <main className="home-content">
                <section className="home-intro">
                    <p className="eyebrow">YOUR COLLABORATION SPACE</p>
                    <h1>Find your next opportunity.</h1>
                    <p>
                        Discover competitions, connect with teammates,
                        and build something meaningful together.
                    </p>
                </section>

                <section className="event-section">
                    <div className="section-heading">
                        <div>
                            <h2>Explore opportunities</h2>
                            <p>Discover events and find teams looking for collaborators.</p>
                        </div>
                    </div>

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
                            Off campus
                        </button>
                    </div>

                    <input
                        className="event-search"
                        type="text"
                        placeholder="Search events and competitions..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {loading && <p className="page-message">Loading events...</p>}

                    {error && <p className="auth-error">{error}</p>}

                    {!loading && !error && filteredEvents.length === 0 && (
                        <div className="empty-state">
                            <h3>No opportunities found</h3>
                            <p>
                                There are no open recruitment opportunities
                                in this category yet.
                            </p>
                        </div>
                    )}

                    {!loading && !error && filteredEvents.length > 0 && (
                        <div className="event-grid">
                            {filteredEvents.map((event) => (
                               <article
                                   className="event-card"
                                   key={event._id}
                                   onClick={() => navigate(`/events/${event._id}`)}
                                   style={{ cursor: "pointer" }}
                               >
                                    <p className="event-label">OPEN OPPORTUNITY</p>

                                    <h3>{event.name}</h3>

                                    <p>
                                        Explore teams currently looking
                                        for collaborators.
                                    </p>

                                    <button>
                                        Explore teams →
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Home;

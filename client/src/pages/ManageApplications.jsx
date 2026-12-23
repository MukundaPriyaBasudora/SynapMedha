
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import apiRequest from "../services/api";
import "../App.css";

function ManageApplications() {
    const { teamPostingId } = useParams();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const data = await apiRequest(
                `/teams/${teamPostingId}/applications`
            );
            setApplications(data.applications || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, [teamPostingId]);

    const handleDecision = async (applicationId, decision) => {
        try {
            setError("");
            setMessage("");

            await apiRequest(
                `/teams/${teamPostingId}/applications/${applicationId}/${decision}`,
                { method: "PUT" }
            );

            setMessage(
                decision === "accept"
                    ? "Applicant accepted successfully!"
                    : "Application rejected successfully!"
            );

            await fetchApplications();
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <div className="applications-page"><p>Loading applications...</p></div>;
    }

    return (
        <div className="applications-page">

            <div className="page-heading">
                <div>
                    <h1>Manage Applications</h1>
                    <p>Review students who want to join your team.</p>
                </div>

                <Link to="/my-postings" className="secondary-button">
                    Back to My Postings
                </Link>
            </div>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            {applications.length === 0 ? (
                <div className="empty-state">
                    <h3>No applications yet</h3>
                    <p>When students apply to your posting, their applications will appear here.</p>
                </div>
            ) : (
                <div className="applications-grid">
                    {applications.map((application) => (
                        <article className="application-card" key={application._id}>

                            <div className="applicant-header">
                                <div className="applicant-avatar">
                                    {(application.applicant?.name || "U")
                                        .charAt(0).toUpperCase()}
                                </div>

                               <div>
                                   <h3>{application.applicant?.name || "Unknown applicant"}</h3>

                                   <p className="applicant-role">
                                         Applied for: {application.selectedRole}
                                   </p>

                                   {application.applicant?._id && (
                                      <Link
                                         to={`/public-profile/${application.applicant._id}`}
                                         className="view-profile-link"
                                       >
                                            View Profile →
                                        </Link>
                                      )}
                                   </div>
                                </div>

                            <div className="applicant-details">
                                <p>
                                    <strong>Skills:</strong>{" "}
                                    {application.applicant?.skills?.join(", ") || "Not provided"}
                                </p>

                                <p>
                                    <strong>Bio:</strong>{" "}
                                    {application.applicant?.bio || "Not provided"}
                                </p>

                                <p>
                                    <strong>Message:</strong>{" "}
                                    {application.message || "No message"}
                                </p>
                            </div>

                            <div className="application-footer">
                                <span className={`status-label status-${application.status}`}>
                                    {application.status}
                                </span>

                                {application.status === "pending" && (
                                    <div className="application-actions">
                                        <button
                                            className="accept-button"
                                            onClick={() => handleDecision(application._id, "accept")}
                                        >
                                            Accept
                                        </button>

                                        <button
                                            className="reject-button"
                                            onClick={() => handleDecision(application._id, "reject")}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>

                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ManageApplications;

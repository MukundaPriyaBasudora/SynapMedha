
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import apiRequest from "../services/api";

function PublicProfile() {
    const { userId } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPublicProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await apiRequest(
                    `/auth/public-profile/${userId}`
                );

                setProfile(data.user);
            } catch (err) {
                setError(err.message || "Unable to load profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchPublicProfile();
    }, [userId]);

    if (loading) {
        return (
            <div className="public-profile-page">
                Loading profile...
            </div>
        );
    }

    if (error) {
        return (
            <div className="public-profile-page">
                <button
                    className="secondary-button"
                    onClick={() => navigate(-1)}
                >
                    ← Go Back
                </button>
                <p className="error-message">{error}</p>
            </div>
        );
    }

    if (!profile) return null;

    return (
        <div className="public-profile-page">

            <button
                type="button"
                className="secondary-button"
                onClick={() => navigate(-1)}
            >
                ← Go Back
            </button>

            <div className="public-profile-card">

                <div className="public-profile-header">

                    {profile.profilePicture ? (
                        <img
                            src={profile.profilePicture}
                            alt={profile.name}
                            className="public-profile-avatar"
                        />
                    ) : (
                        <div className="public-profile-avatar public-profile-placeholder">
                            {profile.name?.charAt(0).toUpperCase() || "S"}
                        </div>
                    )}

                    <div>
                        <h1>{profile.name}</h1>
                        <p>{profile.collegeName || "College not provided"}</p>
                    </div>

                </div>

                <div className="public-profile-section">
                    <h3>About Me</h3>
                    <p>{profile.bio || "No bio added yet."}</p>
                </div>

                <div className="public-profile-section">
                    <h3>Skills</h3>

                    <div className="profile-tags">
                        {profile.skills?.length > 0 ? (
                            profile.skills.map((skill, index) => (
                                <span key={index} className="profile-tag">
                                    {skill}
                                </span>
                            ))
                        ) : (
                            <p>No skills added yet.</p>
                        )}
                    </div>
                </div>

                <div className="public-profile-section">
                    <h3>Interests</h3>

                    <div className="profile-tags">
                        {profile.interests?.length > 0 ? (
                            profile.interests.map((interest, index) => (
                                <span key={index} className="profile-tag">
                                    {interest}
                                </span>
                            ))
                        ) : (
                            <p>No interests added yet.</p>
                        )}
                    </div>
                </div>

                <div className="public-profile-section">
                    <h3>Professional Links</h3>

                    <div className="public-profile-links">

                        {profile.github && (
                            <a
                                href={profile.github}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                GitHub ↗
                            </a>
                        )}

                        {profile.linkedin && (
                            <a
                                href={profile.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                LinkedIn ↗
                            </a>
                        )}

                        {profile.resumeLink && (
                            <a
                                href={profile.resumeLink}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                View Resume ↗
                            </a>
                        )}

                        {!profile.github &&
                            !profile.linkedin &&
                            !profile.resumeLink && (
                                <p>No professional links added yet.</p>
                            )}

                    </div>
                </div>

            </div>
        </div>
    );
}

export default PublicProfile;

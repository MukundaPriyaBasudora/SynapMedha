
import { useEffect, useState } from "react";
import apiRequest from "../services/api";

function Profile() {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        bio: "",
        profilePicture: "",
        collegeName: "",
        resumeLink: "",
        skills: "",
        interests: "",
        github: "",
        linkedin: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await apiRequest("/auth/profile");
                const user = data.user;

                setProfile({
                    name: user.name || "",
                    email: user.email || "",
                    bio: user.bio || "",
                    profilePicture: user.profilePicture || "",
                    collegeName: user.collegeName || "",
                    resumeLink: user.resumeLink || "",
                    skills: user.skills?.join(", ") || "",
                    interests: user.interests?.join(", ") || "",
                    github: user.github || "",
                    linkedin: user.linkedin || ""
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (profile.bio.length > 300) {
            setError("Bio cannot exceed 300 characters.");
            return;
        }

        try {
            setSaving(true);

            const updatedProfile = {
                name: profile.name,
                bio: profile.bio,
                profilePicture: profile.profilePicture,
                collegeName: profile.collegeName,
                resumeLink: profile.resumeLink,
                skills: profile.skills
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter(Boolean),
                interests: profile.interests
                    .split(",")
                    .map((interest) => interest.trim())
                    .filter(Boolean),
                github: profile.github,
                linkedin: profile.linkedin
            };

            const data = await apiRequest("/auth/profile", {
                method: "PUT",
                body: JSON.stringify(updatedProfile)
            });

            const user = data.user;

            setProfile({
                name: user.name || "",
                email: user.email || "",
                bio: user.bio || "",
                profilePicture: user.profilePicture || "",
                collegeName: user.collegeName || "",
                resumeLink: user.resumeLink || "",
                skills: user.skills?.join(", ") || "",
                interests: user.interests?.join(", ") || "",
                github: user.github || "",
                linkedin: user.linkedin || ""
            });

            setSuccess("Profile updated successfully!");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-page">
                Loading profile...
            </div>
        );
    }

    return (
        <div className="profile-page">

            <div className="page-heading">
                <div>
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal information and showcase your skills.
                    </p>
                </div>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>

                <div className="profile-preview">
                    {profile.profilePicture ? (
                        <img
                            src={profile.profilePicture}
                            alt="Profile"
                            className="profile-avatar"
                        />
                    ) : (
                        <div className="profile-avatar profile-placeholder">
                            {profile.name.charAt(0).toUpperCase() || "S"}
                        </div>
                    )}

                    <div>
                        <h2>{profile.name || "Your Name"}</h2>
                        <p>{profile.email}</p>
                    </div>
                </div>

                <div className="profile-fields">

                    <div className="profile-field">
                        <label>Full Name</label>
                        <input
                            name="name"
                            value={profile.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label>Email Address</label>
                        <input
                            value={profile.email}
                            disabled
                        />
                    </div>

                    <div className="profile-field full-width">
                        <label>College Name</label>
                        <input
                            name="collegeName"
                            value={profile.collegeName}
                            onChange={handleChange}
                            placeholder="Enter your college name"
                        />
                        <small>
                            Add your college to discover opportunities within your institution.
                        </small>
                    </div>

                    <div className="profile-field full-width">
                        <label>Profile Picture URL</label>
                        <input
                            name="profilePicture"
                            value={profile.profilePicture}
                            onChange={handleChange}
                            placeholder="Paste an image URL"
                        />
                    </div>

                    <div className="profile-field full-width">
                        <label>About Me</label>
                        <textarea
                            name="bio"
                            value={profile.bio}
                            onChange={handleChange}
                            maxLength={300}
                            rows={4}
                            placeholder="Tell others about yourself..."
                        />
                        <small>
                            {profile.bio.length}/300 characters
                        </small>
                    </div>

                    <div className="profile-field full-width">
                        <label>Skills</label>
                        <input
                            name="skills"
                            value={profile.skills}
                            onChange={handleChange}
                            placeholder="Java, Python, React, SQL"
                        />
                        <small>Separate skills using commas.</small>
                    </div>

                    <div className="profile-field full-width">
                        <label>Interests</label>
                        <input
                            name="interests"
                            value={profile.interests}
                            onChange={handleChange}
                            placeholder="AI, Hackathons, Web Development"
                        />
                        <small>Separate interests using commas.</small>
                    </div>

                    <div className="profile-field">
                        <label>GitHub Profile</label>
                        <input
                            name="github"
                            value={profile.github}
                            onChange={handleChange}
                            placeholder="https://github.com/username"
                        />
                    </div>

                    <div className="profile-field">
                        <label>LinkedIn Profile</label>
                        <input
                            name="linkedin"
                            value={profile.linkedin}
                            onChange={handleChange}
                            placeholder="https://linkedin.com/in/username"
                        />
                    </div>

                    <div className="profile-field full-width">
                        <label>Resume Link</label>
                        <input
                            type="url"
                            name="resumeLink"
                            value={profile.resumeLink}
                            onChange={handleChange}
                            placeholder="https://drive.google.com/..."
                        />
                        <small>
                            Add a publicly accessible Google Drive or other resume link.
                        </small>

                        {profile.resumeLink && (
                            <a
                                href={profile.resumeLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="meeting-link"
                            >
                                View Resume ↗
                            </a>
                        )}
                    </div>

                </div>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {success && (
                    <p className="success-message">{success}</p>
                )}

                <button
                    type="submit"
                    className="primary-button profile-save-button"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Changes"}
                </button>

            </form>
        </div>
    );
}

export default Profile;

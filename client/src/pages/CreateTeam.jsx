
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiRequest from "../services/api";
import "../App.css";

function CreateTeam() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        eventName: "",
        eventLink: "",
        category: "intracollege",
        totalRequired: 1,
        locationType: "virtual",
        location: "",
        remarks: ""
    });

    const [roles, setRoles] = useState([
        { name: "", description: "", totalSlots: 1 }
    ]);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: name === "totalRequired"
                ? Number(value)
                : value
        }));
    };

    const handleRoleChange = (index, field, value) => {
        setRoles((previous) =>
            previous.map((role, i) =>
                i === index
                    ? {
                        ...role,
                        [field]: field === "totalSlots"
                            ? Number(value)
                            : value
                    }
                    : role
            )
        );
    };

    const addRole = () => {
        setRoles((previous) => [
            ...previous,
            { name: "", description: "", totalSlots: 1 }
        ]);
    };

    const removeRole = (index) => {
        setRoles((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const wordCount = form.remarks.trim()
            ? form.remarks.trim().split(/\s+/).length
            : 0;

        if (wordCount > 50) {
            setError("Remarks cannot exceed 50 words.");
            return;
        }

        const filledRoles = roles.filter(
            (role) => role.name.trim() !== ""
        );

        // Create a default role if no roles were specified.
        const finalRoles = filledRoles.length > 0
            ? filledRoles
            : [
                {
                    name: "General Member",
                    description: "General team member",
                    totalSlots: form.totalRequired
                }
            ];

        const roleSlots = finalRoles.reduce(
            (total, role) => total + role.totalSlots,
            0
        );

        if (roleSlots !== form.totalRequired) {
            setError(
                "The total slots across all roles must equal the total required members."
            );
            return;
        }

        setSubmitting(true);

        try {
            const data = await apiRequest("/teams", {
                method: "POST",
                body: JSON.stringify({
                    ...form,
                    roles: finalRoles
                })
            });

            setSuccess(
                data.message ||
                "Your team posting was created successfully!"
            );
        } catch (err) {
            setError(err.message);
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
                    <p className="eyebrow">BUILD YOUR TEAM</p>
                    <h2>Recruit collaborators</h2>
                    <p>
                        Share an opportunity and find students
                        who want to work with you.
                    </p>
                </section>

                <form
                    className="create-team-form"
                    onSubmit={handleSubmit}
                >
                    <h3>Event details</h3>

                    <label>Event name *</label>
                    <input
                        name="eventName"
                        value={form.eventName}
                        onChange={handleChange}
                        placeholder="e.g. Smart India Hackathon"
                        required
                    />

                    <label>Event link *</label>
                    <input
                        type="url"
                        name="eventLink"
                        value={form.eventLink}
                        onChange={handleChange}
                        placeholder="https://example.com"
                        required
                    />

                    <label>Recruitment category *</label>
                    <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                    >
                        <option value="intracollege">Intracollege</option>
                        <option value="intercollege">Intercollege</option>
                        <option value="off-campus">Off campus</option>
                    </select>

                    <label>Total collaborators required *</label>
                    <input
                        type="number"
                        name="totalRequired"
                        min="1"
                        value={form.totalRequired}
                        onChange={handleChange}
                        required
                    />

                    <div className="role-form-section">
                        <h3>Role specifications (optional)</h3>

                        <p>
                            Divide the required positions among different roles.
                            If you leave this section empty, a General Member
                            role will be created automatically.
                        </p>

                        {roles.map((role, index) => (
                            <div className="role-input-card" key={index}>
                                <label>Role name</label>

                                <input
                                    value={role.name}
                                    onChange={(e) =>
                                        handleRoleChange(
                                            index,
                                            "name",
                                            e.target.value
                                        )
                                    }
                                    placeholder="e.g. Frontend Developer"
                                />

                                <label>Role description</label>

                                <textarea
                                    value={role.description}
                                    onChange={(e) =>
                                        handleRoleChange(
                                            index,
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Skills or responsibilities..."
                                    rows={2}
                                />

                                <label>Number of positions</label>

                                <input
                                    type="number"
                                    min="1"
                                    value={role.totalSlots}
                                    onChange={(e) =>
                                        handleRoleChange(
                                            index,
                                            "totalSlots",
                                            e.target.value
                                        )
                                    }
                                />

                                {roles.length > 1 && (
                                    <button
                                        type="button"
                                        className="remove-role-button"
                                        onClick={() => removeRole(index)}
                                    >
                                        Remove role
                                    </button>
                                )}
                            </div>
                        ))}

                        <button
                            type="button"
                            className="add-role-button"
                            onClick={addRole}
                        >
                            + Add another role
                        </button>
                    </div>

                    <h3>Location details</h3>

                    <label>Location type *</label>

                    <select
                        name="locationType"
                        value={form.locationType}
                        onChange={handleChange}
                    >
                        <option value="virtual">Virtual</option>
                        <option value="physical">Physical</option>
                    </select>

                    {form.locationType === "physical" && (
                        <>
                            <label>Location *</label>

                            <input
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                placeholder="Enter venue or city"
                                required
                            />
                        </>
                    )}

                    <label>Additional remarks (maximum 50 words)</label>

                    <textarea
                        name="remarks"
                        value={form.remarks}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Anything else applicants should know?"
                    />

                    <p className="character-count">
                        {form.remarks.trim()
                            ? form.remarks.trim().split(/\s+/).length
                            : 0}/50 words
                    </p>

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    {success && (
                        <p className="apply-success">{success}</p>
                    )}

                    <button type="submit" disabled={submitting}>
                        {submitting
                            ? "Creating posting..."
                            : "Publish recruitment"}
                    </button>

                    {success && (
                        <button
                            type="button"
                            className="cancel-application"
                            onClick={() => navigate("/")}
                        >
                            Back to opportunities
                        </button>
                    )}
                </form>
            </main>
        </div>
    );
}

export default CreateTeam;

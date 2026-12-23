
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import "../../App.css";

function MainLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const navigationItems = [
        { name: "Home", path: "/", icon: "⌂" },
        { name: "Join a Team", path: "/join-team", icon: "♧" },
        { name: "Recruit Collaborators", path: "/create-team", icon: "+" },
        { name: "My Postings", path: "/my-postings", icon: "▤" },
        { name: "My Profile", path: "/profile", icon: "♙" },
        { name: "MockIt", path: "/mockit", icon: "◉" },
        { name: "Chats", path: "/chats", icon: "▣" }
        
    ];

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <h2>SynapMedha</h2>
                    <p>Connect. Collaborate. Grow.</p>
                </div>

                <nav className="sidebar-nav">
                    {navigationItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                isActive ? "sidebar-link active" : "sidebar-link"
                            }
                        >
                            <span className="sidebar-icon">{item.icon}</span>
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <p>{user?.name || "Student"}</p>
                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;

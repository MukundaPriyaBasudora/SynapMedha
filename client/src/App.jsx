
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./routes/ProtectedRoute";
import JoinTeam from "./pages/JoinTeam";
import MainLayout from "./components/layout/MainLayout";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import EventTeams from "./pages/EventTeams";
import CreateTeam from "./pages/CreateTeam";
import ManageApplications from "./pages/ManageApplications";
import MyPostings from "./pages/MyPostings";
import MockIt from "./pages/MockIt";
import Chats from "./pages/Chats";
import PublicProfile from "./pages/PublicProfile";
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/events/:eventId" element={<EventTeams />} />
                        <Route path="/create-team" element={<CreateTeam />} />

                        <Route
                            path="/teams/:teamPostingId/applications"
                            element={<ManageApplications />}
                        />
                        <Route path="/my-postings" element={<MyPostings />} />
                        <Route path="/join-team" element={<JoinTeam />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/mockit" element={<MockIt />} />
                        <Route path="/chats" element={<Chats />} />
                        <Route
                            path="/public-profile/:userId"
                            element={<PublicProfile />}
                       />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

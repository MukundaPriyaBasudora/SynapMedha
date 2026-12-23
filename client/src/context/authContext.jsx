
import { createContext, useContext, useState, useEffect } from "react";
import apiRequest from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check whether a user is already logged in
    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const data = await apiRequest("/auth/profile");
                setUser(data.user);
            } catch (error) {
                localStorage.removeItem("token");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, []);

    // Login function
    const login = async (email, password) => {
        const data = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        localStorage.setItem("token", data.token);
        setUser(data.user);

        return data;
    };

    // Register function
    const register = async (name, email, password) => {
        const data = await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password })
        });

        return data;
    };

    // Logout function
    const logout = async () => {
        try {
            await apiRequest("/auth/logout", {
                method: "POST"
            });
        } finally {
            localStorage.removeItem("token");
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to access authentication
export const useAuth = () => useContext(AuthContext);

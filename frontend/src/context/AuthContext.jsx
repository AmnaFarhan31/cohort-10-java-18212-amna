

import { useState } from "react";
import { AuthContext } from "./AuthContextValue";
import api from "../services/api";

const clearSessionStorage = () => {
    try {
        sessionStorage.removeItem("token");
    } catch {
        // Storage may be blocked by browser settings.
    }

    try {
        sessionStorage.removeItem("user");
    } catch {
        // Storage may be blocked by browser settings.
    }
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const savedUser = sessionStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            clearSessionStorage();
            return null;
        }
    });

    const [loading, setLoading] = useState(false);

    const saveSession = (data) => {
        sessionStorage.setItem("token", data.token);

        const userData = {
            id: data.userId,
            fullName: data.fullName,
        };

        sessionStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    };

    const register = async (formData) => {
        setLoading(true);

        try {
            const response = await api.post("/auth/register", formData);
            saveSession(response.data);
            return response.data;
        } finally {
            setLoading(false);
        }
    };

    const login = async (formData) => {
        setLoading(true);

        try {
            const response = await api.post("/auth/login", formData);
            saveSession(response.data);
            return response.data;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        clearSessionStorage();
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, register, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

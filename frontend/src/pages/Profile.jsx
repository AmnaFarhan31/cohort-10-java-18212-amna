

import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../services/api";

function Profile() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isActive = true;

        const fetchProfile = async () => {
            try {
                const response = await api.get("/users/profile");

                if (!isActive) return;

                setProfile(response.data);
                setError("");
            } catch {
                if (!isActive) return;

                setError(
                    "Unable to load profile. Please try again or login again."
                );
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            isActive = false;
        };
    }, [retryCount]);

    const handleRetry = () => {
        setLoading(true);
        setError("");
        setRetryCount((count) => count + 1);
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    if (loading) {
        return <div className="auth-container">Loading profile...</div>;
    }

    if (error) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <h2>Profile Error</h2>
                    <p>{error}</p>

                    <button type="button" onClick={handleRetry}>
                        Retry
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/contacts")}
                    >
                        Contacts
                    </button>

                    <button type="button" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>My Profile</h2>

                {profile && (
                    <>
                        <p>
                            <strong>Full Name:</strong> {profile.fullName}
                        </p>

                        <p>
                            <strong>Email:</strong>{" "}
                            {profile.email || "Not provided"}
                        </p>

                        <p>
                            <strong>Phone:</strong>{" "}
                            {profile.phone || "Not provided"}
                        </p>
                    </>
                )}

                <Link
                    to="/change-password"
                    className="change-password-link"
                >
                    Change Password
                </Link>

                <button
                    type="button"
                    onClick={() => navigate("/contacts")}
                >
                    Contacts
                </button>

                <button type="button" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </div>
    );
}

export default Profile;

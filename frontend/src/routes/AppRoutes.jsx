

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Profile from "../pages/Profile";
import ChangePassword from "../pages/ChangePassword";
import Contacts from "../pages/Contacts";
import ContactForm from "../pages/ContactForm";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
    const { user } = useAuth();

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={
                        <Navigate
                            to={user ? "/contacts" : "/login"}
                            replace
                        />
                    }
                />

                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/change-password"
                    element={
                        <ProtectedRoute>
                            <ChangePassword />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/contacts"
                    element={
                        <ProtectedRoute>
                            <Contacts />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/contacts/new"
                    element={
                        <ProtectedRoute>
                            <ContactForm />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/contacts/:id/edit"
                    element={
                        <ProtectedRoute>
                            <ContactForm />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to={user ? "/contacts" : "/login"}
                            replace
                        />
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;

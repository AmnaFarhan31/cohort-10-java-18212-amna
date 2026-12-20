
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import contactService from "../services/contactService";
import { useAuth } from "../context/useAuth";

function Contacts() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [contacts, setContacts] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [searchKeyword, setSearchKeyword] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);
    const [completedRequestKey, setCompletedRequestKey] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    const requestGeneration = useRef(0);

    const requestKey = `${searchKeyword}|${page}|${refreshKey}`;
    const loading = completedRequestKey !== requestKey;

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    useEffect(() => {
        let isActive = true;
        const currentGeneration = ++requestGeneration.current;

        const fetchContacts = async () => {
            try {
                const response = searchKeyword.trim()
                    ? await contactService.searchContacts(
                        searchKeyword,
                        page,
                        10
                    )
                    : await contactService.getAllContacts(page, 10);

                if (
                    !isActive ||
                    currentGeneration !== requestGeneration.current
                ) {
                    return;
                }

                setContacts(response.data.content || []);
                setTotalPages(response.data.totalPages || 0);
                setError("");
            } catch (err) {
                if (
                    !isActive ||
                    currentGeneration !== requestGeneration.current
                ) {
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    "Unable to load contacts. Please try again."
                );
            } finally {
                if (
                    isActive &&
                    currentGeneration === requestGeneration.current
                ) {
                    setCompletedRequestKey(requestKey);
                }
            }
        };

        fetchContacts();

        return () => {
            isActive = false;
        };
    }, [page, searchKeyword, refreshKey, requestKey]);

    const handleSearch = (event) => {
        event.preventDefault();

        setPage(0);
        setSearchKeyword(keyword.trim());
        setRefreshKey((current) => current + 1);
    };

    const handleClearSearch = () => {
        setKeyword("");
        setPage(0);
        setSearchKeyword("");
        setRefreshKey((current) => current + 1);
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this contact?"
        );

        if (!confirmed) return;

        const deleteGeneration = requestGeneration.current;

        setDeletingId(id);
        setError("");

        try {
            await contactService.deleteContact(id);

            if (deleteGeneration !== requestGeneration.current) {
                return;
            }

            if (contacts.length === 1 && page > 0) {
                setPage((current) => current - 1);
            } else {
                setRefreshKey((current) => current + 1);
            }
        } catch (err) {
            if (deleteGeneration !== requestGeneration.current) {
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to delete contact."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const handlePrevious = () => {
        if (page > 0 && !loading) {
            setPage((current) => current - 1);
        }
    };

    const handleNext = () => {
        if (page + 1 < totalPages && !loading) {
            setPage((current) => current + 1);
        }
    };

    return (
        <div className="contacts-container">
            <div className="contacts-header">
                <div>
                    <h1>My Contacts</h1>
                    <p>Manage your contacts in one place.</p>
                </div>

                <div className="header-actions">
                    <button onClick={() => navigate("/profile")}>
                        Profile
                    </button>

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                    <button onClick={() => navigate("/contacts/new")}>
                        Add Contact
                    </button>
                </div>
            </div>

            <form onSubmit={handleSearch} className="search-form">
                <input
                    type="text"
                    placeholder="Search by name, email or phone"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                />

                <button type="submit" disabled={loading}>
                    Search
                </button>

                <button
                    type="button"
                    onClick={handleClearSearch}
                    disabled={loading}
                >
                    Clear
                </button>
            </form>

            {loading && <p>Loading contacts...</p>}

            {error && <p className="error-message">{error}</p>}

            {!loading && !error && contacts.length === 0 && (
                <p>No contacts found.</p>
            )}

            {!loading && !error && contacts.length > 0 && (
                <>
                    <div className="contacts-list">
                        {contacts.map((contact) => (
                            <div
                                className="contact-card"
                                key={contact.id}
                            >
                                <h3>
                                    {contact.firstName} {contact.lastName}
                                </h3>

                                <p>Email: {contact.email || "N/A"}</p>
                                <p>Phone: {contact.phone || "N/A"}</p>
                                <p>Company: {contact.company || "N/A"}</p>
                                <p>Address: {contact.address || "N/A"}</p>

                                <div className="contact-actions">
                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/contacts/${contact.id}/edit`
                                            )
                                        }
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(contact.id)}
                                        disabled={deletingId !== null}
                                    >
                                        {deletingId === contact.id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pagination">
                        <button
                            disabled={page === 0 || loading}
                            onClick={handlePrevious}
                        >
                            Previous
                        </button>

                        <span>
                            Page {page + 1} of {Math.max(totalPages, 1)}
                        </span>

                        <button
                            disabled={page + 1 >= totalPages || loading}
                            onClick={handleNext}
                        >
                            Next
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default Contacts;

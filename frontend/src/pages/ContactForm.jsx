
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import contactService from "../services/contactService";

const initialForm = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    company: "",
    notes: "",
};

function ContactForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState(initialForm);
    const [loadedId, setLoadedId] = useState(null);
    const [error, setError] = useState("");

    const loading = Boolean(id) && loadedId !== id;

    useEffect(() => {
        let isActive = true;

        if (!id) {
            return () => {
                isActive = false;
            };
        }

        const loadContact = async () => {
            try {
                const response = await contactService.getContactById(id);

                if (!isActive) return;

                const contact = response.data;

                setForm({
                    firstName: contact.firstName || "",
                    lastName: contact.lastName || "",
                    email: contact.email || "",
                    phone: contact.phone || "",
                    address: contact.address || "",
                    company: contact.company || "",
                    notes: contact.notes || "",
                });

                setError("");
            } catch (err) {
                if (!isActive) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to load contact."
                );
            } finally {
                if (isActive) {
                    setLoadedId(id);
                }
            }
        };

        loadContact();

        return () => {
            isActive = false;
        };
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        try {
            if (id) {
                await contactService.updateContact(id, form);
            } else {
                await contactService.createContact(form);
            }

            navigate("/contacts");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save contact. Please try again."
            );
        }
    };

    if (loading) {
        return <p>Loading contact...</p>;
    }

    return (
        <div className="contact-form-container">
            <h1>{id ? "Edit Contact" : "Add Contact"}</h1>

            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleSubmit}>
                <label>First Name</label>
                <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                />

                <label>Last Name</label>
                <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                />

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                />

                <label>Phone</label>
                <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                />

                <label>Address</label>
                <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                />

                <label>Company</label>
                <input
                    type="text"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                />

                <label>Notes</label>
                <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows="4"
                />

                <button type="submit">
                    {id ? "Update Contact" : "Save Contact"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/contacts")}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}

export default ContactForm;

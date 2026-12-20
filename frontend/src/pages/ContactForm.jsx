
import { useEffect, useRef, useState } from "react";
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

    const [formState, setFormState] = useState({
        contactId: "new",
        values: initialForm,
        error: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const submissionInProgress = useRef(false);

    const currentId = id || "new";

    const form =
        formState.contactId === currentId
            ? formState.values
            : initialForm;

    const error =
        formState.contactId === currentId
            ? formState.error
            : "";

    const loading =
        Boolean(id) && formState.contactId !== currentId;

    useEffect(() => {
        let isActive = true;

        if (!id) {
            return () => {
                isActive = false;
            };
        }

        const loadContact = async () => {
            try {
                const response =
                    await contactService.getContactById(id);

                if (!isActive) return;

                const contact = response.data;

                setFormState({
                    contactId: id,
                    values: {
                        firstName: contact.firstName || "",
                        lastName: contact.lastName || "",
                        email: contact.email || "",
                        phone: contact.phone || "",
                        address: contact.address || "",
                        company: contact.company || "",
                        notes: contact.notes || "",
                    },
                    error: "",
                });
            } catch (err) {
                if (!isActive) return;

                setFormState({
                    contactId: id,
                    values: initialForm,
                    error:
                        err.response?.data?.message ||
                        "Unable to load contact.",
                });
            }
        };

        loadContact();

        return () => {
            isActive = false;
        };
    }, [id]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormState((previous) => {
            const currentValues =
                previous.contactId === currentId
                    ? previous.values
                    : initialForm;

            return {
                contactId: currentId,
                values: {
                    ...currentValues,
                    [name]: value,
                },
                error: "",
            };
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submissionInProgress.current || loading) {
            return;
        }

        if (id && error) {
            return;
        }

        submissionInProgress.current = true;
        setIsSubmitting(true);

        setFormState((previous) => ({
            contactId: currentId,
            values:
                previous.contactId === currentId
                    ? previous.values
                    : initialForm,
            error: "",
        }));

        try {
            if (id) {
                await contactService.updateContact(id, form);
            } else {
                await contactService.createContact(form);
            }

            navigate("/contacts");
        } catch (err) {
            setFormState((previous) => ({
                contactId: currentId,
                values:
                    previous.contactId === currentId
                        ? previous.values
                        : form,
                error:
                    err.response?.data?.message ||
                    "Unable to save contact. Please try again.",
            }));
        } finally {
            submissionInProgress.current = false;
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <p>Loading contact...</p>;
    }

    return (
        <div className="contact-form-container">
            <h1>{id ? "Edit Contact" : "Add Contact"}</h1>

            {error && (
                <p className="error-message">{error}</p>
            )}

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

                <button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        loading ||
                        (Boolean(id) && Boolean(error))
                    }
                >
                    {isSubmitting
                        ? "Saving..."
                        : id
                            ? "Update Contact"
                            : "Save Contact"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/contacts")}
                    disabled={isSubmitting}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}

export default ContactForm;

import { useMemo, useState } from "react";
import { Alert, Button, Card, Container, Form } from "react-bootstrap";
import useApiClient from "./hooks/useApiClient";

export default function ForgotPassword({ onBackToLogin, onResetSuccess }) {
    const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const api = useApiClient();
    const isComplete = useMemo(() => Object.values(form).every((value) => value.trim()), [form]);

    const handleChange = (event) => {
        setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        try {
            setIsSubmitting(true);
            const { response, payload } = await api.resetPassword(form);
            if (!response.ok) {
                setError(payload?.message || "Unable to reset password.");
                return;
            }
            setSuccess("Password reset successfully. You can now login.");
            setTimeout(onResetSuccess, 1200);
        } catch {
            setError("Unable to reset password right now. Please try again later.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Container className="form-wrapper">
            <Card className="signup-card">
                <Card.Body>
                    <h4 className="text-center mb-4">Reset password</h4>
                    {error && <Alert variant="danger">{error}</Alert>}
                    {success && <Alert variant="success">{success}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Form.Control className="mb-3" type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
                        <Form.Control className="mb-3" type="password" name="password" placeholder="New password" value={form.password} onChange={handleChange} minLength={6} required />
                        <Form.Control className="mb-3" type="password" name="confirmPassword" placeholder="Confirm new password" value={form.confirmPassword} onChange={handleChange} required />
                        <Button className="w-100 primary-btn" type="submit" disabled={!isComplete || isSubmitting}>
                            {isSubmitting ? "Resetting..." : "Reset password"}
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
            <Button className="login-btn" variant="outline-secondary" onClick={onBackToLogin}>Back to login</Button>
        </Container>
    );
}
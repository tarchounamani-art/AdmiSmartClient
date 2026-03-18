import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function SsoCallback() {
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");
        const role = params.get("role");

        if (token) {
            document.cookie = `token=${token}; path=/;`;
            toast.success("Login successful!");

            if (role === "ADMIN") navigate("/admin");
            else if (role === "CANDIDAT") navigate("/candidat");
            else navigate("/");
        } else {
            toast.error("SSO login failed.");
            navigate("/login");
        }
    }, [navigate]);

    return <div>Connecting...</div>;
}
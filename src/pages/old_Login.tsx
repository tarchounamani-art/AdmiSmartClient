import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
//import { authService } from "../services/authService";




const old_Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [alert, setAlert] = useState<{ message: string; type: "success" | "danger" } | null>(null);
  const [loading, setLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // small client-side validation
    if (!email.includes("@")) {
      setAlert({ message: "Please enter a valid email.", type: "danger" });
      return;
    }

    setLoading(true);
    setAlert(null);

    try {
      //await authService.login(email, password);

      setAlert({ message: "Login successful! Redirecting...", type: "success" });
      setEmail("");
      setPassword("");

      // you can also store user info in context/store here
      setTimeout(() => navigate("/register"), 2000);
    } catch (error: any) {
      setAlert({ message: error.message || "An error occurred.", type: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8 col-xl-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h1 className="h4 mb-3 text-center">Log in</h1>

           //   {alert && <div className={`alert alert-${alert.type}`} role="alert">{alert.message}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                  {loading ? "Logging in..." : "Log in"}
                </button>
              </form>

              <div className="mt-3 text-center">
                <Link to="/register">Create an account</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default old_Login;

import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { authService } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next"
import Switcher from "../components/LanguageSwitcher";

type LoginData = {
  email: string;
  password: string;
};

// ✅ Add JWT payload type
type JwtPayload = {
  userId: number;
  role: string;
  iat: number;
  exp: number;
};



// ✅ Simple manual JWT decode function — no library needed
function parseJwt(token: string): JwtPayload {
  const base64Payload = token.split(".")[1];
  const payload = atob(base64Payload);
  return JSON.parse(payload);
}

export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [consent, setConsent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors }
  } = useForm<LoginData>();

  const buttonText = isSubmitting ? t("login.loading") : t("login.button");


  /* ---------------- ✅ Handle Google OAuth Redirect ---------------- */
  useEffect(() => {
    // ✅ Use window.location.search directly
    const search = window.location.search;
    console.log("Search string:", search);
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const error = params.get("error");

    if (error) {
      toast.error(t("login.failed"));
      return;
    }


    if (token) {
      // Store token
      localStorage.setItem("token", token);

      // Remove token from URL
      // window.history.replaceState({}, "", "/login");
      window.history.replaceState({}, "", window.location.pathname);

      // Decode token to get role
      try {
        // ✅ Use manual decode instead of jwt-decode library
        const decoded = parseJwt(token);
        const roleName = decoded.role;


        toast.success(t("login.success"));

        if (roleName === "ADMIN") navigate("/admin");
        else if (roleName === "CANDIDAT") navigate("/candidat");


      } catch (e) {
        toast.error(t("login.failed"));
      }
    }
  }, []);

  /* ---------------- OTP STATE ---------------- */

  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState(1);

  /* ---------------- PASSWORD LOGIN ---------------- */

  const loginFun = async (data: LoginData) => {
    try {
      const delay = new Promise((resolve) => setTimeout(resolve, 500));

      const res = await authService.login(data);

      if (!res.user) {
        throw new Error(t("login.failed"));
      }

      toast.success(t("login.success"));

      const roleName = res.user.role?.name ?? res.user.role;


      await delay;

      if (roleName === "ADMIN") navigate("/admin");
      else if (roleName === "CANDIDAT") {
        console.log("rolename ", roleName);

        navigate("/candidat");
      }

      reset();

    } catch (error: any) {
      toast.error(error.message || t("login.failed"));
    }
  };

  /* ---------------- OTP FUNCTIONS ---------------- */

  const sendOtp = async () => {
    try {
      if (!consent) {
        toast.error("You must accept terms and privacy policy");
        return;
      }
      await authService.requestOtp({ email: otpEmail });

      toast.success(t("otp.sent"));
      setOtpStep(2);

    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await authService.verifyOtp({
        email: otpEmail,
        otp: otpCode
      });

      toast.success(t("otp.success"));

      const roleName = res.data.user?.role?.name ?? res.data.user?.role;
      console.log("User role after OTP login: ", roleName);

      if (roleName === "ADMIN") navigate("/admin");
      else if (roleName === "CANDIDAT") navigate("/candidat");

      reset();

    } catch (error: any) {
      toast.error(t("otp.invalid"));
    }

  };

  /* ---------------- SSO ---------------- */

  const loginWithGoogle = () => {
    if (!consent) {
      toast.error("You must accept terms and privacy policy");
      return;
    }
    window.location.href = "http://localhost:3000/AdmiSmart/auth/sso/google";
  };

  const loginWithMicrosoft = () => {
    if (!consent) {
      toast.error("You must accept terms and privacy policy");
      return;
    }
    window.location.href = "http://localhost:3000/AdmiSmart/auth/sso/microsoft";
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="container py-5">
      <Switcher />

      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8 col-xl-6">

          <div className="card shadow-sm">
            <div className="card-body">

              <h1 className="h4 mb-3 text-center">
                {t("login.title")}
              </h1>

              {/* PASSWORD LOGIN */}

              <form onSubmit={handleSubmit(loginFun)}>

                <div className="mb-3">
                  <label className="form-label">
                    {t("login.email")}
                  </label>

                  <input
                    type="email"
                    className="form-control"
                    {...register("email", {
                      required: t("validation.email_required"),
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: t("validation.valid_email_required")
                      }
                    })}
                  />

                  {errors.email && (
                    <div className="text-danger mt-1">
                      {errors.email.message}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    {t("login.password")}
                  </label>

                  <input
                    type="password"
                    className="form-control"
                    {...register("password", {
                      required: t("validation.password_required"),
                      minLength: {
                        value: 6,
                        message: t("validation.password_lenght_required")
                      }
                    })}
                  />

                  {errors.password && (
                    <div className="text-danger mt-1">
                      {errors.password.message}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={isSubmitting}
                >
                  {isSubmitting && (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  )}
                  {buttonText}
                </button>

              </form>

              <div className="mt-3 text-center">
                <Link to="/register">{t("register.title")}</Link>
              </div>

              {/* DIVIDER */}

              <hr className="my-4" />

              <p className="text-center text-muted">
                {t("login.or")}
              </p>

              {/* OTP LOGIN */}

              <h6 className="text-center mb-3">
                {t("otp.login_with_email")}
              </h6>

              {otpStep === 1 && (
                <div className="mb-3">

                  <input
                    type="email"
                    className="form-control"
                    placeholder={t("login.email")}
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                  />

                  <button
                    className="btn btn-secondary w-100 mt-2"
                    onClick={sendOtp}
                  >
                    {t("otp.send")}
                  </button>

                </div>
              )}

              {otpStep === 2 && (
                <div className="mb-3">

                  <input
                    type="text"
                    className="form-control"
                    placeholder={t("otp.enter")}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                  />

                  <button
                    className="btn btn-success w-100 mt-2"
                    onClick={verifyOtp}
                  >
                    {t("otp.verify")}
                  </button>

                  <button
                    className="btn btn-link w-100"
                    onClick={sendOtp}
                  >
                    {t("otp.resend")}
                  </button>

                </div>
              )}

              {/* SSO LOGIN */}

              <hr className="my-4" />

              <button
                className="btn btn-outline-dark w-100 mb-2"
                onClick={loginWithGoogle}
              >
                {t("sso.loginWithGoogle")}
              </button>

              <button
                className="btn btn-outline-primary w-100"
                onClick={loginWithMicrosoft}
              >
                {t("sso.loginWithMicrosoft")}
              </button>
              <div className="form-check mb-3">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="consent"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="consent">
                  I agree to the{" "}
                  <Link to="/terms">Terms of Service</Link> and{" "}
                  <Link to="/privacy">Privacy Policy</Link>
                </label>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

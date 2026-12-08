import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useContext } from "react";
import AuthCard from "./AuthCard";
import { AuthContext, normalizeAuthUser } from "../context/AuthContext";
import { dashboardPathForRole } from "../lib/dashboardMenus";

type JwtPayload = {
  userId: number;
  role: string;
  iat: number;
  exp: number;
};



function parseJwt(token: string): JwtPayload {
  const base64Payload = token.split(".")[1];
  const payload = atob(base64Payload);
  return JSON.parse(payload);
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { setUser } = useContext(AuthContext);
  const [consent, setConsent] = useState(false);
  const isRegistering = location.pathname === "/register";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const error = params.get("error");

    if (error) {
      toast.error(t("login.failed"));
      return;
    }


    if (token) {
      localStorage.setItem("token", token);
      window.history.replaceState({}, "", window.location.pathname);

      try {
        const decoded = parseJwt(token);
          const user = normalizeAuthUser(decoded);
          if (!user) throw new Error("Missing user role");

        toast.success(t("login.success"));
          setUser(user);
          navigate(dashboardPathForRole(user.role) ?? "/unauthorized", { replace: true });

      } catch (e) {
        toast.error(t("login.failed"));
      }
    }
  }, [navigate, setUser, t]);


  return (
    <div className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center bg-gray-50 px-4 py-8 sm:px-6 lg:py-12">
      <AuthCard
        isRegistering={isRegistering}
        onToggleAuthMode={() => navigate(isRegistering ? "/login" : "/register")}
        consent={consent}
        onConsentChange={setConsent}
      />

    </div>
  );
}

{/* <div className="">
            <section className="">

              <h1 className="h1 text-black">
                {t("login.title")}
              </h1>

             

              <form onSubmit={handleSubmit(loginFun)}>

                <div>
                  <label className="label text-zinc-700" htmlFor="login-email">
                    {t("login.email")}
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "login-email-error" : undefined}
                    className="body rounded-md border border-zinc-300 bg-zinc-50 text-black outline-none transition placeholder:text-zinc-400 focus:border-red focus:bg-white focus:ring-2 focus:ring-red/20"
                    {...register("email", {
                      required: t("validation.email_required"),
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: t("validation.valid_email_required")
                      }
                    })}
                  />

                  {errors.email && (
                    <div id="login-email-error" className="caption text-red">
                      {errors.email.message}
                    </div>
                  )}
                </div>

                <div>
                  <label className="label text-zinc-700" htmlFor="login-password">
                    {t("login.password")}
                  </label>

                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "login-password-error" : undefined}
                    className="body rounded-md border border-zinc-300 bg-zinc-50 text-black outline-none transition placeholder:text-zinc-400 focus:border-red focus:bg-white focus:ring-2 focus:ring-red/20"
                    {...register("password", {
                      required: t("validation.password_required"),
                      minLength: {
                        value: 6,
                        message: t("validation.password_lenght_required")
                      }
                    })}
                  />

                  {errors.password && (
                    <div id="login-password-error" className="caption text-red">
                      {errors.password.message}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="cta rounded-md bg-red text-white transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                >
                  {isSubmitting && (
                    <span className="animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                  )}
                  {buttonText}
                </button>

              </form>

              <div className="text-center">
                <Link className="navigation text-red underline-offset-4 hover:underline" to="/register">{t("register.title")}</Link>
              </div>

            </section>

            <section className="border-t border-zinc-200 bg-zinc-50/60 md:border-l md:border-t-0">
             
              <hr className="border-zinc-200" />

              <p className="caption text-center uppercase text-zinc-500">
                {t("login.or")}
              </p>

              

              <h6 className="h3 text-black">
                {t("otp.login_with_email")}
              </h6>

              {otpStep === 1 && (
                <div>
                  <label className="label text-zinc-700" htmlFor="otp-email">
                    {t("login.email")}
                  </label>
                  <div>

                    <input
                      id="otp-email"
                      type="email"
                      autoComplete="email"
                      className="body rounded-md border border-zinc-300 bg-white text-black outline-none transition placeholder:text-zinc-400 focus:border-red focus:ring-2 focus:ring-red/20"
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                    />

                    <button
                      type="button"
                      className="cta rounded-md border border-red text-red transition hover:bg-red/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red"
                      onClick={sendOtp}
                    >
                      {t("otp.send")}
                    </button>
                  </div>
                </div>
              )}

              {otpStep === 2 && (
                <div>
                  <label className="label text-zinc-700" htmlFor="otp-code">
                    {t("otp.enter")}
                  </label>
                  <div>

                    <input
                      id="otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      className="body rounded-md border border-zinc-300 bg-white text-black outline-none transition placeholder:text-zinc-400 focus:border-red focus:ring-2 focus:ring-red/20"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                    />

                    <button
                      type="button"
                      className="cta rounded-md bg-red text-white transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red"
                      onClick={verifyOtp}
                    >
                      {t("otp.verify")}
                    </button>

                    <button
                      type="button"
                      className="navigation text-zinc-600 transition hover:bg-zinc-100 hover:text-black"
                      onClick={sendOtp}
                    >
                      {t("otp.resend")}
                    </button>
                  </div>
                </div>
              )}

            
              <hr className="border-zinc-200" />

              <button
                type="button"
                className="navigation rounded-md border border-zinc-300 text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red"
                onClick={loginWithGoogle}
              >
                {t("sso.loginWithGoogle")}
              </button>

              <button
                type="button"
                className="navigation rounded-md border border-zinc-300 text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red"
                onClick={loginWithMicrosoft}
              >
                {t("sso.loginWithMicrosoft")}
              </button>
              <div className="border-t border-zinc-100">
                <input
                  type="checkbox"
                  className="accent-red"
                  id="consent"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <label className="caption text-zinc-600" htmlFor="consent">
                  I agree to the{" "}
                  <Link className="text-red underline-offset-2 hover:underline" to="/terms">Terms of Service</Link> and{" "}
                  <Link className="text-red underline-offset-2 hover:underline" to="/privacy">Privacy Policy</Link>
                </label>
              </div>
            </section>
          </div> */}
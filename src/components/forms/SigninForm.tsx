
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { authService } from "../../services/authService";
import { AuthContext, normalizeAuthUser } from "../../context/AuthContext";
import { dashboardPathForRole } from "../../lib/dashboardMenus";

import { Button } from "../reusable/ui/Button";
import googleIcon from "../../assets/icons/google.png";
import microsoftIcon from "../../assets/icons/bi_microsoft.png";
import { FormField } from "../reusable/ui/Form/FormField";

type LoginData = {
  email: string;
  password: string;
};

type SigninFormProps = {
  consent: boolean;
  onConsentChange: (consent: boolean) => void;
};

export default function SigninForm({ consent, onConsentChange }: SigninFormProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { setUser } = useContext(AuthContext);

  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState(1);
  const [isOtpWorking, setIsOtpWorking] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<LoginData>();

  const login = async (data: LoginData) => {
    try {
      const response = await authService.login(data);
      const user = normalizeAuthUser(response.user);
      if (!user) throw new Error(t("login.failed"));

      setUser(user);
      toast.success(t("login.success"));
      navigate(dashboardPathForRole(user.role) ?? "/unauthorized", { replace: true });
      reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("login.failed"));
    }
  };

  const sendOtp = async () => {
    const email = otpEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error(email ? t("validation.valid_email_required") : t("validation.email_required"));
      return;
    }
    if (!consent) {
      toast.error(t("auth.consentRequired"));
      return;
    }

    setIsOtpWorking(true);
    try {
      await authService.requestOtp({ email });
      setOtpEmail(email);
      setOtpCode("");
      toast.success(t("otp.sent"));
      setOtpStep(2);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("login.failed"));
    } finally {
      setIsOtpWorking(false);
    }
  };

  const verifyOtp = async () => {
    if (!otpCode.trim()) {
      toast.error(t("otp.invalid"));
      return;
    }

    setIsOtpWorking(true);
    try {
      const response = await authService.verifyOtp({ email: otpEmail.trim(), otp: otpCode.trim() });
      const user = normalizeAuthUser(response.data.user);
      if (!user) throw new Error(t("login.failed"));

      setUser(user);
      toast.success(t("otp.success"));
      navigate(dashboardPathForRole(user.role) ?? "/unauthorized", { replace: true });
      reset();
    } catch {
      toast.error(t("otp.invalid"));
    } finally {
      setIsOtpWorking(false);
    }
  };

  const loginWithProvider = (provider: "google" | "microsoft") => {
    if (!consent) {
      toast.error(t("auth.consentRequired"));
      return;
    }
    window.location.href = `http://localhost:3000/AdmiSmart/auth/sso/${provider}`;
  };

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <header>
        <p className="eyebrow text-red">{t("auth.eyebrow")}</p>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-black sm:text-3xl">{t("login.title")}</h1>
      </header>

      <div className="flex items-center gap-3">
        <button type="button" aria-label={t("sso.loginWithGoogle")} title={t("sso.loginWithGoogle")} onClick={() => loginWithProvider("google")} className="inline-flex size-11 items-center justify-center rounded-md border border-gray-200 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red">
          <img className="size-5" src={googleIcon} alt="" />
        </button>
        <button type="button" aria-label={t("sso.loginWithMicrosoft")} title={t("sso.loginWithMicrosoft")} onClick={() => loginWithProvider("microsoft")} className="inline-flex size-11 items-center justify-center rounded-md border border-gray-200 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red">
          <img className="size-5" src={microsoftIcon} alt="" />
        </button>
        <span className="text-sm text-gray-500">{t("login.or")}</span>
      </div>

      <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit(login)}>
        <FormField
          id="login-email"
          label={t("login.email")}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", {
            required: t("validation.email_required"),
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t("validation.valid_email_required") },
          })}
        />
        <FormField
          id="login-password"
          label={t("login.password")}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password", { required: t("validation.password_required") })}
        />
        <Button type="submit" disabled={isSubmitting} className="h-11 w-full rounded-md bg-black text-white hover:bg-gray-800">
          {isSubmitting ? t("login.loading") : t("login.button")}
        </Button>
      </form>

      <section aria-labelledby="otp-heading" className="w-full border-t border-gray-200 pt-5">
        <div className="mb-4">
          <h2 id="otp-heading" className="text-sm font-semibold text-black">{t("otp.login_with_email")}</h2>
          {otpStep === 2 && <p className="mt-1 text-xs text-gray-500">{otpEmail}</p>}
        </div>
        {otpStep === 1 ? (
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <FormField
              id="otp-email"
              label={t("login.email")}
              type="email"
              autoComplete="email"
              value={otpEmail}
              onChange={(event) => setOtpEmail(event.target.value)}
            />
            <Button type="button" onClick={sendOtp} disabled={isOtpWorking} className="h-11 w-full rounded-md sm:w-auto">
              {isOtpWorking ? t("otp.sending") : t("otp.send")}
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <FormField
              id="otp-code"
              label={t("otp.enter")}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={8}
              value={otpCode}
              onChange={(event) => setOtpCode(event.target.value)}
            />
            <Button type="button" onClick={verifyOtp} disabled={isOtpWorking} className="h-11 w-full rounded-md sm:w-auto">
              {isOtpWorking ? t("otp.verifying") : t("otp.verify")}
            </Button>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <button
                type="button"
                className="text-sm font-medium text-gray-600 underline-offset-4 hover:text-black hover:underline"
                onClick={() => {
                  setOtpStep(1);
                  setOtpCode("");
                }}
              >
                {t("otp.changeEmail")}
              </button>
              <button
                type="button"
                className="text-sm font-medium text-red underline-offset-4 hover:underline disabled:opacity-50"
                onClick={sendOtp}
                disabled={isOtpWorking}
              >
                {t("otp.resend")}
              </button>
            </div>
          </div>
        )}
      </section>

      <label className="flex items-start gap-2 text-xs leading-5 text-gray-600">
        <input
          type="checkbox"
          className="mt-1 size-4 shrink-0 accent-red"
          checked={consent}
          onChange={(event) => onConsentChange(event.target.checked)}
        />
        <span className="min-w-0">
          {t("auth.consentPrefix")} <Link className="text-red underline underline-offset-2" to="/terms">{t("auth.terms")}</Link> {t("auth.and")} {" "}
          <Link className="text-red underline underline-offset-2" to="/privacy">{t("auth.privacy")}</Link>
        </span>
      </label>
    </section>
  );
}

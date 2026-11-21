
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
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
    if (!consent) {
      toast.error("You must accept terms and privacy policy");
      return;
    }

    try {
      await authService.requestOtp({ email: otpEmail });
      toast.success(t("otp.sent"));
      setOtpStep(2);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("login.failed"));
    }
  };

  const verifyOtp = async () => {
    try {
      const response = await authService.verifyOtp({ email: otpEmail, otp: otpCode });
      const user = normalizeAuthUser(response.data.user);
      if (!user) throw new Error(t("login.failed"));

      setUser(user);
      toast.success(t("otp.success"));
      navigate(dashboardPathForRole(user.role) ?? "/unauthorized", { replace: true });
      reset();
    } catch {
      toast.error(t("otp.invalid"));
    }
  };

  const loginWithProvider = (provider: "google" | "microsoft") => {
    if (!consent) {
      toast.error("You must accept terms and privacy policy");
      return;
    }
    window.location.href = `http://localhost:3000/AdmiSmart/auth/sso/${provider}`;
  };

  return (
    <section className="flex h-full flex-col items-center gap-6 px-8 py-10 lg:w-full">
      <h1 className="heading-2 text-center text-black">{t("login.title")}</h1>

      <div className="flex items-center justify-center gap-4">
        <button type="button" title={t("sso.loginWithGoogle")} onClick={() => loginWithProvider("google")}>
          <img className="size-12" src={googleIcon} alt={t("sso.loginWithGoogle")} />
        </button>
        <button type="button" title={t("sso.loginWithMicrosoft")} onClick={() => loginWithProvider("microsoft")}>
          <img className="size-12" src={microsoftIcon} alt={t("sso.loginWithMicrosoft")} />
        </button>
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
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("login.loading") : t("login.button")}
        </Button>
      </form>

      <div className="w-full border-t border-grey pt-5">
        <p className="body mb-4 text-center text-black">{t("otp.login_with_email")}</p>
        {otpStep === 1 ? (
          <div className="flex items-end gap-3">
            <FormField
              id="otp-email"
              label={t("login.email")}
              type="email"
              autoComplete="email"
              value={otpEmail}
              onChange={(event) => setOtpEmail(event.target.value)}
            />
            <Button type="button" onClick={sendOtp}>{t("otp.send")}</Button>
          </div>
        ) : (
          <div className="flex items-end gap-3">
            <FormField
              id="otp-code"
              label={t("otp.enter")}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otpCode}
              onChange={(event) => setOtpCode(event.target.value)}
            />
            <Button type="button" onClick={verifyOtp}>{t("otp.verify")}</Button>
          </div>
        )}
      </div>

      <label className="caption flex items-start gap-2 text-grey">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => onConsentChange(event.target.checked)}
        />
        <span>
          I agree to the <a className="text-red underline" href="/terms">Terms of Service</a> and{" "}
          <a className="text-red underline" href="/privacy">Privacy Policy</a>
        </span>
      </label>
    </section>
  );
}

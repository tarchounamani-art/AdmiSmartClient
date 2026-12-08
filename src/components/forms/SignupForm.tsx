
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { authService } from "../../services/authService";
import { FormField } from "../reusable/ui/Form/FormField";
import { Button } from "../reusable/ui/Button";

type RegisterData = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
  showPassword?: boolean;
};

export function SignupForm() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting, errors }
  } = useForm<RegisterData>({
    defaultValues: { showPassword: false }
  });

  const showPassword = watch("showPassword");
  const passwordButtonText = showPassword ? t("register.password.hide") : t("register.password.show");
  const buttonText = isSubmitting ? t("register.registering") : t("register.title");

  const registerFun = async (data: RegisterData) => {
    try {
      await authService.register(data);
      toast.success(t("register.success"));
      reset();
      navigate("/login", { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : t("register.failed"));
    }
  };

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <header>
        <p className="eyebrow text-red">{t("auth.eyebrow")}</p>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-black sm:text-3xl">{t("register.title")}</h1>
      </header>

      <form className="flex w-full flex-col gap-5" onSubmit={handleSubmit(registerFun)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FormField
              id="first_name"
              label={t("register.first_name")}
              type="text"
              autoComplete="given-name"
              error={errors.first_name?.message}
              {...register("first_name", { required: t("validation.first_name_required") })}
            />
          </div>

          <div>
            <FormField
              id="last_name"
              label={t("register.last_name")}
              type="text"
              autoComplete="family-name"
              error={errors.last_name?.message}
              {...register("last_name", { required: t("validation.last_name_required") })}
            />
          </div>
        </div>


        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FormField
              id="register-email"
              label={t("login.email")}
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email", {
                required: t("validation.email_required"),
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: t("validation.valid_email_required")
                }
              })}
            />
          </div>

          <div>
            <FormField
              id="register-password"
              label={t("login.password")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password", {
                required: t("validation.password_required"),
                minLength: {
                  value: 6,
                  message: t("validation.password_length_required")
                }
              })}
            />
            <button
              type="button"
              className="navigation mt-2 text-red hover:underline"
              onClick={() => setValue("showPassword", !showPassword)}
            >
              {passwordButtonText}
            </button>
          </div>
        </div>


        <div>
          <FormField
            id="phone"
            label={t("register.phone")}
            type="tel"
            autoComplete="tel"
            {...register("phone")}
          />
        </div>

        <Button type="submit" disabled={isSubmitting} className="h-11 w-full rounded-md bg-black text-white hover:bg-gray-800">
          {isSubmitting && <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
          {buttonText}
        </Button>
      </form>
    </section>
  );
}

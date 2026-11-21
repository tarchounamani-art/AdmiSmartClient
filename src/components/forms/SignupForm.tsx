
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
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
      toast.success("Registration successful! Redirecting...");
      setTimeout(() => navigate("/login"), 3000);
      reset();
    } catch (error: any) {
      toast.error(error.message || "Registration failed");
    }
  };

  return (
    <section className="h-full flex flex-col gap-6 px-8 py-10 lg:w-full ">
      <h1 className="heading-2 text-center text-black">{t("register.title")}</h1>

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
                  message: t("validation.password_lenght_required")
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

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
          {buttonText}
        </Button>
      </form>
    </section>
  );
}



export default function Signup() {
  return (
    <div className="flex min-h-full items-center justify-center bg-zinc-100 px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-lg bg-white shadow-md lg:grid-cols-2">
        <SignupForm />

        <aside className="flex flex-col items-center justify-center gap-8 bg-red px-8 py-12 text-center text-white sm:px-12">
          <div>
            <h2 className="heading-2 text-white">Welcome back</h2>
            <p className="body-highlight mt-4 text-white">Already have an account? Sign in to continue.</p>
          </div>
          <Link className="cta rounded-md border border-white px-5 py-3 text-white transition hover:bg-white hover:text-red" to="/login">
            Sign in
          </Link>
        </aside>
      </div>
    </div>
  );
}

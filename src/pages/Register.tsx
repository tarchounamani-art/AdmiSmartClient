//import React from "react";
//import RegisterForm from "../components/RegisterForm";

//const Register = () => <RegisterForm />;

//export default Register;
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom"; // for redirect after registration
import { authService } from "../services/authService";
import { toast } from "react-toastify";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useTranslation } from "react-i18next";


type RegisterData = {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone?: string;
    showPassword?: boolean; // optional field just to track UI state
};

export default function RegisterForm() {
    const navigate = useNavigate();

    const { t, i18n } = useTranslation();





    // Use react-hook-form and get isSubmitting and errors
    const { register, handleSubmit, reset, watch, setValue, formState: { isSubmitting, errors } } = useForm<RegisterData>(
        {
            defaultValues: {
                showPassword: false
            }
        }
    );

    const showPassword = watch("showPassword"); // true / false
    const passwordButtonText = showPassword ? t("register.password.hide") : t("register.password.show");

    const buttonText = isSubmitting
        ? t("register.registering")
        : t("register.title");

    const registerFun = async (data: RegisterData) => {
        try {

            await authService.register(data);

            toast.success("Registration successful! Redirecting...");
            setTimeout(() => navigate("/login"), 3000);

            reset(); // all fields reset to empty (or default values)
        } catch (error: any) {
            toast.error(error.message || "Registration failed");
        }

    }


    return (
        <div className="container py-5">
            <LanguageSwitcher />
            <div className="row justify-content-center">
                <div className="col-md-7 col-lg-6">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h1 className="h4 mb-3 text-center">{t("register.title")}</h1>



                            <form onSubmit={handleSubmit(registerFun)}>
                                <div className="mb-3">
                                    <label htmlFor="first_name" className="form-label">{t("register.first_name")}</label>
                                    <input id="first_name" type="text" className="form-control"
                                        {...register("first_name", {
                                            required: t("validation.first_name_required")
                                        })} />
                                    {errors.first_name && (
                                        <div className="text-danger">
                                            {errors.first_name.message}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="last_name" className="form-label">{t("register.last_name")}</label>
                                    <input id="last_name" type="text" className="form-control"
                                        {...register("last_name", {
                                            required: t("validation.last_name_required")
                                        })} />
                                    {errors.last_name && (
                                        <div className="text-danger">
                                            {errors.last_name.message}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="email" className="form-label">{t("login.email")}</label>
                                    <input id="email" type="email" className="form-control"
                                        {...register("email", {
                                            required: t("validation.email_required"),
                                            pattern: {
                                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                                message: t("validation.valid_email_required")
                                            }
                                        })} />
                                    {errors.email && (
                                        <div className="text-danger">
                                            {errors.email.message}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="password" className="form-label">{t("login.password")}</label>
                                    <div className="input-group">
                                        <input
                                            id="password"
                                            type={watch("showPassword") ? "text" : "password"}
                                            className="form-control"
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
                                            className="btn btn-outline-secondary"
                                            onClick={() => setValue("showPassword", !watch("showPassword"))}
                                        >
                                            {passwordButtonText}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <div className="text-danger mt-1">
                                            {errors.password.message}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="phone" className="form-label">{t("register.phone")}</label>
                                    <input id="phone" type="tel" className="form-control"
                                        {...register("phone")} />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting && <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>}
                                    {buttonText}
                                </button>
                            </form>

                            <div className="mt-3 text-center">
                                <Link to="/login">{t("register.redirect_button_to_login")}</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
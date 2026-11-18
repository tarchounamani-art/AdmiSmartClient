//import React from "react";
//import RegisterForm from "../components/RegisterForm";

//const Register = () => <RegisterForm />;

//export default Register;
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom"; // for redirect after registration
import { authService } from "../services/authService";
import { toast } from "react-toastify";

import { useTranslation } from "react-i18next";
import Switcher from "../components/LanguageSwitcher";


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
        <div className="">
            <Switcher />
            <div className="">
                <div className="">
                    <div className="">
                        <div className="">
                            <h1 className="">{t("register.title")}</h1>



                            <form onSubmit={handleSubmit(registerFun)}>
                                <div className="">
                                    <label htmlFor="first_name" className="">{t("register.first_name")}</label>
                                    <input id="first_name" type="text" className=""
                                        {...register("first_name", {
                                            required: t("validation.first_name_required")
                                        })} />
                                    {errors.first_name && (
                                        <div className="">
                                            {errors.first_name.message}
                                        </div>
                                    )}
                                </div>

                                <div className="">
                                    <label htmlFor="last_name" className="">{t("register.last_name")}</label>
                                    <input id="last_name" type="text" className=""
                                        {...register("last_name", {
                                            required: t("validation.last_name_required")
                                        })} />
                                    {errors.last_name && (
                                        <div className="">
                                            {errors.last_name.message}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="email" className="">{t("login.email")}</label>
                                    <input id="email" type="email" className=""
                                        {...register("email", {
                                            required: t("validation.email_required"),
                                            pattern: {
                                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                                message: t("validation.valid_email_required")
                                            }
                                        })} />
                                    {errors.email && (
                                        <div className="">
                                            {errors.email.message}
                                        </div>
                                    )}
                                </div>

                                <div className="">
                                    <label htmlFor="password" className="">{t("login.password")}</label>
                                    <div className="">
                                        <input
                                            id="password"
                                            type={watch("showPassword") ? "text" : "password"}
                                            className=""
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
                                            className=""
                                            onClick={() => setValue("showPassword", !watch("showPassword"))}
                                        >
                                            {passwordButtonText}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <div className="">
                                            {errors.password.message}
                                        </div>
                                    )}
                                </div>

                                <div className="">
                                    <label htmlFor="phone" className="">{t("register.phone")}</label>
                                    <input id="phone" type="tel" className=""
                                        {...register("phone")} />
                                </div>

                                <button
                                    type="submit"
                                    className=""
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting && <span className="" role="status" aria-hidden="true"></span>}
                                    {buttonText}
                                </button>
                            </form>

                            <div className="">
                                <Link to="/login">{t("register.redirect_button_to_login")}</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
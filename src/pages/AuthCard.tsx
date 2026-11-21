import { Button } from "../components/reusable/ui/Button";
import { SignupForm } from "../components/forms/SignupForm";
import SigninForm from "../components/forms/SigninForm";


type AuthCardProps = {
    isRegistering: boolean;
    onToggleAuthMode: () => void;
    consent: boolean;
    onConsentChange: (consent: boolean) => void;
};

export default function AuthCard({ isRegistering, onToggleAuthMode, consent, onConsentChange }: AuthCardProps) {

    return (


        <div className="relative w-6/7 h-full  rounded-lg bg-white shadow-md flex flex-col lg:flex-row lg:justify-between">

            {/* FORM PANEL */}
            <div
                className={`
            absolute top-0 left-0
            w-full h-full lg:w-1/2
            transition-transform duration-700 ease-in-out
            ${isRegistering ? "lg:translate-x-full" : "lg:translate-x-0"}
          `}
            >
                <div className="w-full h-full p-10 overflow-y-auto">
                    {isRegistering
                        ? <SignupForm />
                        : <SigninForm consent={consent} onConsentChange={onConsentChange} />}
                </div>
            </div>

            {/* RED PANEL */}
            <div
                className={`
            absolute top-0 right-0
            w-full h-full lg:w-1/2
            transition-transform duration-700 ease-in-out
            ${isRegistering ? "lg:-translate-x-full" : "lg:translate-x-0"}
          `}
            >
                <div className="w-full h-full rounded-lg bg-red flex flex-col items-center justify-center gap-12 px-12 py-12">

                    <div className="flex flex-col gap-4 items-center justify-center">
                        <h2 className="heading-2 text-white text-center">
                            {isRegistering ? "Welcome back!" : "Join us"}
                        </h2>

                        <p className="h2 text-white text-center">
                            {isRegistering
                                ? "Sign in to continue your journey"
                                : "Create an account to start your journey"}
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={onToggleAuthMode}
                        className="bg-red text-white border-white"
                    >
                        {isRegistering ? "Sign In" : "Join Now"}
                    </Button>


                </div>
            </div>

        </div>

    );

}

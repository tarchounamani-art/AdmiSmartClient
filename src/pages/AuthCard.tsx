import { Button } from "../components/reusable/ui/Button";
import { SignupForm } from "../components/forms/SignupForm";
import SigninForm from "../components/forms/SigninForm";
import { useTranslation } from "react-i18next";


type AuthCardProps = {
    isRegistering: boolean;
    onToggleAuthMode: () => void;
    consent: boolean;
    onConsentChange: (consent: boolean) => void;
};

export default function AuthCard({ isRegistering, onToggleAuthMode, consent, onConsentChange }: AuthCardProps) {
    const { t } = useTranslation();
    const toggleLabel = isRegistering ? t("home.signIn") : t("home.getStarted");

    return (
        <div className="grid w-full max-w-6xl overflow-hidden rounded-md border border-gray-200 bg-white shadow-xl shadow-black/5 lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
            <div className="min-w-0 px-5 py-7 sm:px-9 sm:py-10 lg:px-11 lg:py-12">
                {isRegistering
                    ? <SignupForm />
                    : <SigninForm consent={consent} onConsentChange={onConsentChange} />}

                <div className="mt-7 border-t border-gray-200 pt-5 lg:hidden">
                    <p className="caption mb-3 text-gray-600">
                        {isRegistering ? t("auth.haveAccount") : t("auth.needAccount")}
                    </p>
                    <Button type="button" variant="outline" onClick={onToggleAuthMode} className="h-11 w-full rounded-md border-gray-300">
                        {toggleLabel}
                    </Button>
                </div>
            </div>

            <aside className="relative hidden min-h-full flex-col justify-between overflow-hidden bg-black p-10 text-white lg:flex xl:p-12">
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-red" />
                <div className="relative">
                    <p className="flex items-center gap-2 font-heading text-lg font-bold">
                        <span className="inline-flex size-8 items-center justify-center rounded-sm bg-red text-sm text-white">A</span>
                        AdmiSmart
                    </p>
                    <p className="eyebrow mt-16 text-white/55">{t("auth.eyebrow")}</p>
                    <h2 className="mt-4 max-w-md font-heading text-3xl font-semibold leading-tight xl:text-4xl">
                        {t(isRegistering ? "auth.registerTitle" : "auth.loginTitle")}
                    </h2>
                    <p className="mt-5 max-w-md text-sm leading-6 text-white/70">{t("auth.description")}</p>
                </div>

                <div className="relative border-t border-white/15 pt-6">
                    <p className="caption mb-4 text-white/60">
                        {isRegistering ? t("auth.haveAccount") : t("auth.needAccount")}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onToggleAuthMode}
                        className="h-11 min-w-36 rounded-md border-white/35 bg-transparent px-4 text-white hover:bg-white hover:text-black"
                    >
                        {toggleLabel}
                    </Button>
                </div>
            </aside>
        </div>
    );
}

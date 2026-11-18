
import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Switcher from "../../components/LanguageSwitcher";

export default function Main() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-white text-black body">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link className="h3 text-black" to="/">
            Admi<span className="text-red">Smart</span>
          </Link>

          

          <div className="[&_button]:navigation [&_button]:rounded-md [&_button]:px-3 [&_button]:py-2 [&_button]:text-zinc-600 [&_button]:transition [&_button:hover]:bg-zinc-100 [&_button:hover]:text-black">
            <Switcher />
          </div>


          <nav aria-label={t("home.navigation")} className="flex items-center gap-2">
            <Link className="navigation rounded-md px-3 py-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-black" to="/login">
              {t("home.login")}
            </Link>
            <Link className="navigation rounded-md bg-red px-3 py-2 text-white transition hover:brightness-90" to="/register">
              {t("home.register")}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export function LandingPage() {
  const { t } = useTranslation();

  const workflowSteps = [
    { number: "01", title: t("home.stepOne"), detail: t("home.stepOneDetail") },
    { number: "02", title: t("home.stepTwo"), detail: t("home.stepTwoDetail") },
    { number: "03", title: t("home.stepThree"), detail: t("home.stepThreeDetail") }
  ];

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
      <div>
        <p className="eyebrow text-red">{t("home.eyebrow")}</p>
        <h1 className="heading-2 mt-5 max-w-xl text-black tracking-normal">
          {t("home.title")}
        </h1>
        <p className="body-highlight mt-6 max-w-xl text-zinc-600">
          {t("home.description")}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link className="cta rounded-md bg-red px-5 py-3 text-white transition hover:brightness-90" to="/register">
            {t("home.getStarted")}
          </Link>
          <Link className="cta rounded-md border border-zinc-300 px-5 py-3 text-black transition hover:bg-zinc-50" to="/login">
            {t("home.signIn")}
          </Link>
        </div>
      </div>

      <div className="border border-zinc-200 bg-zinc-50 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <p className="eyebrow text-zinc-500">{t("home.workflowLabel")}</p>
          <span className="caption rounded-full bg-red/10 px-3 py-1 text-red">{t("home.workflowTag")}</span>
        </div>
        <ol className="divide-y divide-zinc-200">
          {workflowSteps.map((step) => (
            <li className="grid grid-cols-[auto_1fr] gap-4 px-5 py-5" key={step.number}>
              <span className="h3 text-red">{step.number}</span>
              <div>
                <h2 className="h3 text-black">{step.title}</h2>
                <p className="body mt-1 text-zinc-600">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="caption border-t border-zinc-200 px-5 py-4 text-zinc-500">
          {t("home.workflowFooter")}
        </p>
      </div>
    </section>
  );
}

import { useTranslation } from "react-i18next";

const Switcher = () => {
  const { i18n } = useTranslation();

  return (
    <div aria-label="Language" className="flex items-center gap-1 rounded-md border border-gray-200 bg-gray-50 p-1">
      <button
        type="button"
        aria-pressed={i18n.resolvedLanguage === "en"}
        className={`navigation min-h-8 rounded px-2.5 text-xs transition ${i18n.resolvedLanguage === "en" ? "bg-black text-white" : "text-gray-600 hover:bg-white hover:text-black"}`}
        onClick={() => i18n.changeLanguage("en")}
      >
        English
      </button>
      <button
        type="button"
        aria-pressed={i18n.resolvedLanguage === "fr"}
        className={`navigation min-h-8 rounded px-2.5 text-xs transition ${i18n.resolvedLanguage === "fr" ? "bg-black text-white" : "text-gray-600 hover:bg-white hover:text-black"}`}
        onClick={() => i18n.changeLanguage("fr")}
      >
        Français
      </button>
    </div>
  );
};

export default Switcher;

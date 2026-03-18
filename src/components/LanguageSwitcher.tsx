import React from "react";
import { useTranslation } from "react-i18next";

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  return (
    <div className="d-flex justify-content-end gap-2 mb-3">
      <button
        type="button"
        className="btn btn-sm btn-outline-primary"
        onClick={() => i18n.changeLanguage("en")}
      >
        English
      </button>
      <button
        type="button"
        className="btn btn-sm btn-outline-primary"
        onClick={() => i18n.changeLanguage("fr")}
      >
        Français
      </button>
    </div>
  );
};

export default LanguageSwitcher;

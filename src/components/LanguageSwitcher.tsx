import React from "react";
import { useTranslation } from "react-i18next";

const Switcher: React.FC = () => {
  const { i18n } = useTranslation();

  return (
    <div className="">
      <button
        type="button"
        className=""
        onClick={() => i18n.changeLanguage("en")}
      >
        English
      </button>
      <button
        type="button"
        className=""
        onClick={() => i18n.changeLanguage("fr")}
      >
        Français
      </button>
    </div>
  );
};

export default Switcher;

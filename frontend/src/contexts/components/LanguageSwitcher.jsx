import React from "react";
import { useLanguage } from "../contexts/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const languages = [
    { code: "en", label: "EN" },
    { code: "si", label: "සිං" },
    { code: "ta", label: "தமிழ்" },
  ];

  return (
    <div className="flex items-center space-x-1 rounded-md border border-slpa-border p-1 dark:border-slpa-border/20">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLanguage(lang.code)}
          className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
            language === lang.code
              ? "bg-slpa-blue text-white dark:text-slpa-bg"
              : "text-slate-600 hover:bg-slate-100 dark:text-slpa-border dark:hover:bg-slpa-blueDark/10 dark:hover:text-slpa-bg"
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}

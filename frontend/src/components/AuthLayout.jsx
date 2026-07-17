import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import logo from "../assets/Sri_Lanka_Ports_Authority_logo.png";

export default function AuthLayout({ mode, onSwitchMode, sideImage, children }) {
  const { t } = useLanguage();
  const isLogin = mode === "login";

  return (
    <div className="flex min-h-screen flex-col bg-slpa-bg dark:bg-slpa-text transition-colors duration-200">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-slpa-border bg-white px-6 py-3 dark:border-slpa-border/20 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <img src={logo} alt="SLPA" className="h-10 w-10" />
          <div className="leading-tight">
            <p className="text-lg font-bold text-slpa-text dark:text-slpa-bg">SLPA</p>
            <p className="text-xs text-slate-500 dark:text-slpa-border">
              Container Damage
              <br />
              Detection System
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slpa-border">
          {isLogin ? t("noAccount") : t("alreadyHaveAccount")}{" "}
          <button
            type="button"
            onClick={onSwitchMode}
            className="font-medium text-slpa-blue hover:text-slpa-blueDark dark:hover:text-slpa-gold"
          >
            {isLogin ? t("registerNow") : t("loginNow")}
          </button>
        </p>
      </header>

      {/* Body */}
      <main className="flex flex-1 flex-col lg:flex-row">
        {sideImage && (
          <div className="hidden lg:block lg:w-1/2">
            <img src={sideImage} alt="" className="h-full w-full object-cover" />
          </div>
        )}
        <div
          className={`flex flex-1 items-center justify-center px-4 py-12 ${
            sideImage ? "lg:w-1/2" : ""
          }`}
        >
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slpa-text px-6 py-4 text-center dark:border-t dark:border-slpa-border/20">
        <p className="flex items-center justify-center gap-2 text-sm font-medium text-slpa-bg">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
          Secure &bull; Reliable &bull; Efficient
        </p>
        <p className="mt-1 text-xs text-slate-400">
          &copy; {new Date().getFullYear()} {t("footerLeft")}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

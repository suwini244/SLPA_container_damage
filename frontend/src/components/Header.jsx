import React from "react";
import logo from "../assets/Sri_Lanka_Ports_Authority_logo.png";
import StatusBadge from "./StatusBadge";
import Clock from "./Clock";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "../contexts/LanguageContext";

export default function Header({ isConnected, isDetecting, currentUser, onLogout }) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 border-slpa-border border-b bg-white/80 backdrop-blur-md dark:bg-slpa-text/80 transition-colors duration-200">
      <div className="mx-auto flex max-w-[95%] flex-col gap-3 px-3 py-3 sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <img src={logo} alt="SLPA" className="h-10 w-10 object-contain sm:h-12 sm:w-12" />
          <div>
            <h1 className="text-base font-semibold text-slpa-text dark:text-slpa-bg sm:text-lg">
              {t("title")}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slpa-border sm:text-sm">
              {t("subtitle")}
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 items-center gap-2 text-xs sm:flex sm:w-auto sm:flex-wrap sm:justify-end sm:gap-4 sm:text-sm">
          <StatusBadge
            label={t("cameraStatus")}
            ok={isConnected}
            okText={t("connected")}
            badText={t("notConnected")}
          />
          <StatusBadge
            label={t("detectionStatus")}
            ok={isDetecting}
            okText={t("running")}
            badText={t("stopped")}
          />
          <Clock />
          <LanguageSwitcher />
          <ThemeToggle />

          {currentUser && (
            <div className="col-span-2 flex items-center justify-end gap-2 border-t border-slpa-border pt-2 dark:border-slpa-border/20 sm:col-span-1 sm:ml-2 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slpa-blue">
                  <span className="text-sm font-medium text-white">
                    {(currentUser.email || currentUser.username || "U").charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="hidden text-sm font-medium text-slate-700 dark:text-slpa-border sm:block">
                  {currentUser.username || currentUser.email}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                {t("logout")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

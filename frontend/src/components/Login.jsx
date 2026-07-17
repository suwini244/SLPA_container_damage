import React, { useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import AuthLayout from "./AuthLayout";
import portImage from "../assets/WhatsApp Image 2026-07-01 at 23.58.03.jpeg";
import { API_BASE_URL } from "../utils/api";

export default function Login({ onSwitchToRegister, onLoginSuccess }) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.emailOrUsername.trim()) {
      newErrors.emailOrUsername = t("fieldRequired");
    }
    if (!formData.password) {
      newErrors.password = t("fieldRequired");
    } else if (formData.password.length < 6) {
      newErrors.password = t("passwordMinLength");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        if (onLoginSuccess) {
          onLoginSuccess({ ...data.user, token: data.token });
        }
      } else if (data.errors) {
        const fieldErrors = {};
        Object.entries(data.errors).forEach(([field, messages]) => {
          fieldErrors[field] = Array.isArray(messages) ? messages[0] : messages;
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ general: data.error || t("loginFailed") });
      }
    } catch {
      setErrors({ general: t("loginFailed") });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout mode="login" onSwitchMode={onSwitchToRegister} sideImage={portImage}>
      <div className="w-full max-w-md">
        <div className="rounded-lg border border-slpa-border bg-white p-8 shadow-sm dark:bg-slate-900 dark:border-slpa-border/20 transition-colors duration-200">
          {/* Icon and Header */}
          <div className="text-center mb-6">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slpa-blue/10">
              <svg className="h-7 w-7 text-slpa-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slpa-text dark:text-slpa-bg">
              {t("loginTitle")}!
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slpa-border">
              {t("loginSubtitle")}
            </p>
          </div>

          {errors.general && (
            <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-400">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email or Username */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                {t("emailOrUsername")}
              </label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <input
                  type="text"
                  name="emailOrUsername"
                  value={formData.emailOrUsername}
                  onChange={handleChange}
                  placeholder={t("emailOrUsernamePlaceholder")}
                  className={`w-full rounded-md border pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.emailOrUsername
                      ? "border-red-500 dark:border-red-500"
                      : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
              </div>
              {errors.emailOrUsername && (
                <p className="mt-1 text-xs text-red-500">{errors.emailOrUsername}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                {t("password")}
              </label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t("passwordPlaceholder")}
                  className={`w-full rounded-md border pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.password
                      ? "border-red-500 dark:border-red-500"
                      : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slpa-border dark:hover:text-slpa-bg transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slpa-border text-slpa-blue focus:ring-slpa-blue dark:border-slpa-border/40 dark:bg-slpa-text"
                />
                <span className="text-sm text-slate-600 dark:text-slpa-border">
                  {t("rememberMe")}
                </span>
              </label>
              <button
                type="button"
                className="text-sm font-medium text-slpa-blue hover:text-slpa-blueDark dark:text-slpa-blue dark:hover:text-slpa-gold"
              >
                {t("forgotPassword")}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-slpa-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-slpa-blueDark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t("loggingIn")}
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  {t("loginBtn")}
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center">
            <div className="flex-1 border-t border-slpa-border dark:border-slpa-border/20"></div>
            <span className="px-3 text-xs text-slate-500 dark:text-slpa-border">{t("or")}</span>
            <div className="flex-1 border-t border-slpa-border dark:border-slpa-border/20"></div>
          </div>

          {/* Register Button */}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-slpa-border px-4 py-2.5 text-sm font-medium text-slpa-text hover:bg-slpa-bg dark:border-slpa-border/40 dark:text-slpa-bg dark:hover:bg-slate-800 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-3a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            {t("registerNow")}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

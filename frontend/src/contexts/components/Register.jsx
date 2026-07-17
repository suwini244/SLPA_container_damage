import React, { useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import AuthLayout from "./AuthLayout";
import portImage from "../assets/WhatsApp Image 2026-07-01 at 23.55.32.jpeg";
import { API_BASE_URL } from "../utils/api";

export default function Register({ onSwitchToLogin, onRegisterSuccess }) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    employeeId: "",
    phone: "",
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = t("fieldRequired");
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = t("fullNameMinLength");
    }

    if (!formData.username.trim()) {
      newErrors.username = t("fieldRequired");
    } else if (formData.username.length < 3) {
      newErrors.username = t("usernameMinLength");
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = t("usernameInvalid");
    }

    if (!formData.email.trim()) {
      newErrors.email = t("fieldRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t("emailInvalid");
    }

    if (!formData.password) {
      newErrors.password = t("fieldRequired");
    } else if (formData.password.length < 8) {
      newErrors.password = t("passwordMinLengthReg");
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = t("passwordRequirements");
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = t("fieldRequired");
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t("passwordMismatch");
    }

    if (formData.phone && !/^[+]?[\d\s-]{10,}$/.test(formData.phone)) {
      newErrors.phone = t("phoneInvalid");
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = t("mustAgreeTerms");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        if (onRegisterSuccess) {
          onRegisterSuccess({ ...data.user, token: data.token });
        }
      } else if (data.errors) {
        const fieldErrors = {};
        Object.entries(data.errors).forEach(([field, messages]) => {
          fieldErrors[field] = Array.isArray(messages) ? messages[0] : messages;
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ general: data.error || t("registrationFailed") });
      }
    } catch {
      setErrors({ general: t("registrationFailed") });
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return { strength: 0, label: "" };
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

    const labels = ["", t("weak"), t("fair"), t("good"), t("strong"), t("veryStrong")];
    const colors = ["", "bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-green-600"];
    
    return { strength, label: labels[strength], color: colors[strength] };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <AuthLayout mode="register" onSwitchMode={onSwitchToLogin} sideImage={portImage}>
      <div className="w-full max-w-lg">
        {/* Form Card */}
        <div className="rounded-lg border border-slpa-border bg-white p-8 shadow-sm dark:bg-slate-900 dark:border-slpa-border/20 transition-colors duration-200">
          {/* Icon and Header */}
          <div className="text-center mb-6">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slpa-gold/20">
              <svg className="h-7 w-7 text-slpa-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-3a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slpa-text dark:text-slpa-bg">
              {t("registerTitle")}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slpa-border">
              {t("registerSubtitle")}
            </p>
          </div>

          {errors.general && (
            <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-400">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                {t("fullName")} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder={t("fullNamePlaceholder")}
                className={`w-full rounded-md border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                  errors.fullName ? "border-red-500" : "border-slpa-border dark:border-slpa-border/40"
                }`}
              />
              {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
            </div>

            {/* Username & Email Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                  {t("username")} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder={t("usernamePlaceholder")}
                  className={`w-full rounded-md border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.username ? "border-red-500" : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
                {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                  {t("email")} <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("emailPlaceholder")}
                  className={`w-full rounded-md border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.email ? "border-red-500" : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>
            </div>

            {/* Employee ID & Phone Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                  {t("employeeId")}
                </label>
                <input
                  type="text"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder={t("employeeIdPlaceholder")}
                  className="w-full rounded-md border border-slpa-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:border-slpa-border/40 dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                  {t("phone")}
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t("phonePlaceholder")}
                  className={`w-full rounded-md border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.phone ? "border-red-500" : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                {t("password")} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t("createPasswordPlaceholder")}
                  className={`w-full rounded-md border px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.password ? "border-red-500" : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slpa-border dark:hover:text-slpa-bg transition-colors"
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
              {formData.password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          level <= passwordStrength.strength
                            ? passwordStrength.color
                            : "bg-slate-200 dark:bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slpa-border">
                    {t("passwordStrength")}: {passwordStrength.label}
                  </p>
                </div>
              )}
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slpa-border mb-1">
                {t("confirmPassword")} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t("confirmPasswordPlaceholder")}
                  className={`w-full rounded-md border px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-slpa-blue dark:bg-slpa-text dark:text-slpa-bg dark:placeholder-slpa-border/50 transition-colors ${
                    errors.confirmPassword ? "border-red-500" : "border-slpa-border dark:border-slpa-border/40"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slpa-border dark:hover:text-slpa-bg transition-colors"
                >
                  {showConfirmPassword ? (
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
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
            </div>

            {/* Terms Agreement */}
            <div>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  className="mt-1 w-4 h-4 rounded border-slpa-border text-slpa-blue focus:ring-slpa-blue dark:border-slpa-border/40 dark:bg-slpa-text"
                />
                <span className="text-sm text-slate-600 dark:text-slpa-border">
                  {t("agreeToTerms")}{" "}
                  <button type="button" className="text-slpa-blue hover:underline">
                    {t("termsOfService")}
                  </button>{" "}
                  {t("and")}{" "}
                  <button type="button" className="text-slpa-blue hover:underline">
                    {t("privacyPolicy")}
                  </button>
                </span>
              </label>
              {errors.agreeToTerms && <p className="mt-1 text-xs text-red-500">{errors.agreeToTerms}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-slpa-gold px-4 py-2.5 text-sm font-medium text-black hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t("creatingAccount")}
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-3a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  {t("registerBtn")}
                </>
              )}
            </button>
          </form>

          {/* Trust notice */}
          <div className="mt-6 flex items-start gap-2 rounded-md bg-slpa-blue/5 border border-slpa-blue/20 p-3 dark:bg-slpa-blue/10">
            <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-slpa-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <p className="text-xs text-slate-600 dark:text-slpa-border">
              <span className="font-medium text-slpa-text dark:text-slpa-bg">Your information is secure with us.</span>
              {" "}We protect your data and ensure privacy.
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
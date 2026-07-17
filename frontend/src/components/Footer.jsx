import { useLanguage } from "../contexts/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="sticky bottom-0 z-50 border-t bg-white/80 backdrop-blur-md py-4 text-center text-sm text-slate-500 dark:bg-slpa-text/80 dark:border-slpa-border/10 dark:text-slpa-border transition-colors duration-200">
      © {new Date().getFullYear()} {t("footerLeft")}
    </footer>
  );
}

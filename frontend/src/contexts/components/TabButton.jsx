export default function TabButton({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded px-4 py-2 text-sm font-medium transition-colors duration-200 ${
        active
          ? "bg-slpa-blue text-white shadow-sm dark:bg-slpa-blue dark:text-slpa-bg"
          : "text-slate-600 hover:bg-slate-100 dark:text-slpa-border dark:hover:bg-slpa-blueDark/10 dark:hover:text-slpa-bg"
      }`}
    >
      {children}
    </button>
  );
}

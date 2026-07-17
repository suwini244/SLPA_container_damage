export default function Card({ children, className = "" }) {
  return (
    <div className={`rounded-lg border border-slpa-border bg-white p-5 dark:bg-slpa-text dark:border-slpa-border/20 transition-colors duration-200 ${className}`}>
      {children}
    </div>
  );
}

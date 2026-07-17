export default function MiniCard({ title, desc }) {
  return (
    <div className="rounded-lg border bg-white p-4 dark:bg-slpa-text dark:border-slpa-border/20 transition-colors duration-200">
      <p className="font-semibold dark:text-slpa-bg">{title}</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slpa-border">{desc}</p>
    </div>
  );
}

export default function InfoBox({ title, value }) {
  return (
    <div className="rounded-md border p-3 dark:border-slpa-border/20 dark:bg-slpa-text">
      <p className="text-xs text-slate-500 dark:text-slpa-border">{title}</p>
      <p className="font-semibold dark:text-slpa-bg">{value}</p>
    </div>
  );
}

export default function StatusBadge({ label, ok, okText, badText }) {
  return (
    <span
      className={`rounded-md px-3 py-1 text-xs font-medium ${
        ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {label}: {ok ? okText : badText}
    </span>
  );
}

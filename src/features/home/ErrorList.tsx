export function ErrorList({ title, errors }: { title: string; errors: readonly string[] }) {
  if (errors.length === 0) return null;
  return (
    <div role="alert" className="mt-3 rounded-lg border border-destructive p-3 text-sm">
      <p className="font-semibold text-destructive">{title}</p>
      <ul className="mt-1 list-disc pl-5">
        {errors.slice(0, 8).map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    </div>
  );
}

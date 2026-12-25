export default function Loading() {
  return (
    <div role="status" aria-label="Memuat data" className="animate-pulse space-y-4">
      <div className="h-10 w-48 rounded-full bg-soft" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-24 rounded-[1.75rem] bg-lav" />)}</div>
      <div className="h-72 rounded-[1.75rem] bg-lav" />
    </div>
  );
}

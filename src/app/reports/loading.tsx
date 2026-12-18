export default function LoadingReports() {
  return (
    <main
      className="container"
      aria-busy="true"
      aria-label="Loading your reports"
    >
      <div
        className="skeleton"
        style={{ height: 34, width: 260, margin: "38px 0 14px" }}
      />
      <div
        className="skeleton"
        style={{ height: 18, width: 340, marginBottom: 28 }}
      />
      {[1, 2, 3].map((n) => (
        <div
          className="skeleton"
          key={n}
          style={{ height: 145, marginBottom: 14, borderRadius: 12 }}
        />
      ))}
      <span className="sr-only">Loading your reports…</span>
    </main>
  );
}

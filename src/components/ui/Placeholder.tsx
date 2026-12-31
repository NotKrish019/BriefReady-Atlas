/** Phase 0 only. Delete once every screen is built. */
export function Placeholder({ title, owner }: { title: string; owner: string }) {
  return (
    <section className="rounded-lg border border-dashed border-current/40 p-4">
      <h2 className="font-semibold">{title}</h2>
      <p>Not built yet. Owner: {owner}</p>
    </section>
  );
}

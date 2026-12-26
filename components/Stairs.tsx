/** Tangga enam kotak dari profil perusahaan, dipakai sebagai pergantian latar antarbagian. */
export function Stairs({ to, flip }: { to: "ivory" | "charcoal"; flip?: boolean }) {
  return (
    <div className={`stairs to-${to}`} data-flip={flip} aria-hidden="true">
      {[1, 2, 3, 4, 5, 6].map((n) => <i key={n} />)}
    </div>
  );
}

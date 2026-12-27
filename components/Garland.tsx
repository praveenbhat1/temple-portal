/**
 * A marigold and jasmine garland, strung in swags along the top of a section
 * the way a toran hangs over the temple doorway. One swag is drawn once and
 * repeated as a background, so it fits any width for about 2 KB.
 */
const W = 168;
const COUNT = 12;

function flower(x: number, y: number, r: number, petal: string, heart: string): string {
  const petals = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return `<circle cx='${(x + Math.cos(a) * r * 0.62).toFixed(1)}' cy='${(y + Math.sin(a) * r * 0.62).toFixed(1)}' r='${(r * 0.42).toFixed(1)}'/>`;
  }).join("");
  return `<g fill='${petal}'>${petals}<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${(r * 0.7).toFixed(1)}'/></g><circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${(r * 0.36).toFixed(1)}' fill='${heart}'/>`;
}

const KINDS: [string, string][] = [
  ["#e8780f", "#b9500a"],
  ["#f2b632", "#d08a12"],
  ["#e8780f", "#b9500a"],
  ["#fff8ea", "#e9dcbd"],
];

const SWAG = (() => {
  let body = "";
  // Starts and ends on the seam, so neighbouring tiles share a flower.
  for (let i = 0; i <= COUNT; i++) {
    const t = i / COUNT;
    const [petal, heart] = KINDS[i % KINDS.length];
    body += flower(t * W, 9 + 26 * Math.sin(t * Math.PI), 8.5, petal, heart);
  }
  // The jasmine tassel that hangs where two swags meet.
  for (const x of [0, W]) {
    for (let i = 0; i < 4; i++) body += flower(x, 21 + i * 9, 5 - i * 0.5, i === 3 ? "#9c1c1c" : "#fff8ea", i === 3 ? "#7a1212" : "#e9dcbd");
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='56' viewBox='0 0 ${W} 56'>${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

export default function Garland({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-14 w-full pointer-events-none ${className}`}
      style={{ backgroundImage: SWAG, backgroundRepeat: "repeat-x", backgroundPosition: "center top" }}
    />
  );
}

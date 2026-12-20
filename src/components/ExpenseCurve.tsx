import { type Transaction, money, localISO } from "../lib/domain";

const day = 86400000;
const utcDay = (date: string) => Date.parse(date) / day;

/** ISO date-only strings are UTC midnights, so DST cannot shift a day index. */
export function ExpenseCurve({
  monthly,
  range,
}: {
  monthly: Transaction[];
  range: [string, string];
}) {
  const start = utcDay(range[0]);
  const end = Math.min(utcDay(range[1]), utcDay(localISO()));
  const last = monthly.reduce(
    (day, row) =>
      row.kind === "expense" ? Math.max(day, utcDay(row.date)) : day,
    end,
  );
  const totals = Array<number>(Math.max(1, last - start + 1)).fill(0);
  for (const row of monthly) {
    if (row.kind !== "expense") continue;
    const index = utcDay(row.date) - start;
    totals[index] = (totals[index] ?? 0) + row.amountTomans;
  }
  const peak = Math.max(...totals);
  const height = (value: number) => 96 - (76 * value) / (peak || 1);
  const step = 360 / Math.max(1, totals.length - 1);
  let y = height(totals[0]);
  let line = "M0 " + y;
  for (let n = 1; n < totals.length; n++) {
    const mid = (n - 0.5) * step;
    const next = height(totals[n] ?? 0);
    line += ` C${mid} ${y} ${mid} ${next} ${n * step} ${next}`;
    y = next;
  }
  if (totals.length === 1) line += " H360";
  return (
    <svg
      className="expense-curve"
      role="img"
      aria-label={`روند هزینه‌های روزانه، بیشترین هزینه در یک روز ${money(peak)}`}
      viewBox="0 0 400 124"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="wash" x2="0" y2="1">
          <stop stopColor="#747aff" stopOpacity=".48" />
          <stop offset="1" stopColor="#748aff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stroke">
          <stop stopColor="#35bcea" />
          <stop offset=".6" stopColor="#586dff" />
          <stop offset="1" stopColor="#a077ff" />
        </linearGradient>
      </defs>
      <path d={line + " V124 H0 Z"} fill="url(#wash)" />
      <path
        d={line}
        pathLength="1"
        fill="none"
        stroke="url(#stroke)"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="360" cy={y} r="13" fill="#946aff44" />
      <circle
        cx="360"
        cy={y}
        r="6"
        stroke="white"
        strokeWidth="2.5"
        fill="#896aff"
      />
    </svg>
  );
}

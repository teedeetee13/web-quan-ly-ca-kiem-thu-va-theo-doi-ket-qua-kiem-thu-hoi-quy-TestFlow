/** Biểu đồ vẽ bằng SVG thuần, không thêm thư viện. Màu trạng thái dùng chung với thanh tỉ lệ kết quả. */
import { STATUS_LABEL, fmtPct } from '../labels';
import type { ResultStatus, RunStats } from '../types';

export const STATUS_COLOR: Record<ResultStatus, string> = {
  PASSED: '#16a34a',
  FAILED: '#dc2626',
  BLOCKED: '#d97706',
  UNTESTED: '#cbd5e1',
};
const ORDER: ResultStatus[] = ['PASSED', 'FAILED', 'BLOCKED', 'UNTESTED'];

/** Biểu đồ vành khuyên: tỉ lệ các trạng thái, giữa vòng là tổng số. */
export function Donut({ counts, label }: { counts: Record<ResultStatus, number>; label: string }) {
  const total = ORDER.reduce((s, k) => s + counts[k], 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label={label}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#eef0f4" strokeWidth="18" />
        {total > 0 &&
          ORDER.filter((k) => counts[k] > 0).map((k) => {
            const len = (counts[k] / total) * c;
            const el = (
              <circle
                key={k}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={STATUS_COLOR[k]}
                strokeWidth="18"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 70 70)"
              />
            );
            offset += len;
            return el;
          })}
        <text x="70" y="68" textAnchor="middle" className="donut-total">
          {total}
        </text>
        <text x="70" y="88" textAnchor="middle" className="donut-label">
          {label}
        </text>
      </svg>
      <ul className="legend">
        {ORDER.map((k) => (
          <li key={k}>
            <span className="swatch" style={{ background: STATUS_COLOR[k] }} />
            {STATUS_LABEL[k]} <b>{counts[k]}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Xu hướng qua các phiên bản: cột chồng là số ca theo trạng thái, đường là tỷ lệ đạt (trục phải 0–100%).
 * Điểm tỷ lệ đạt bị bỏ qua khi đợt chưa có dữ liệu (passRate = null).
 */
export function TrendChart({ points }: { points: (RunStats & { version: string; name: string })[] }) {
  const W = 720;
  const H = 240;
  const pad = { l: 40, r: 44, t: 30, b: 44 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxTotal = Math.max(1, ...points.map((p) => p.total));
  const slot = iw / Math.max(1, points.length);
  const bw = Math.min(46, slot * 0.55);
  const x = (i: number) => pad.l + slot * i + slot / 2;
  const yPct = (v: number) => pad.t + ih - v * ih;
  const line = points
    .map((p, i) => (p.passRate === null ? null : `${x(i)},${yPct(p.passRate)}`))
    .filter(Boolean)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="trend-chart" role="img" aria-label="Xu hướng kết quả qua các phiên bản">
      {[0, 0.25, 0.5, 0.75, 1].map((g) => (
        <g key={g}>
          <line x1={pad.l} x2={W - pad.r} y1={yPct(g)} y2={yPct(g)} stroke="#eef0f4" />
          <text x={W - pad.r + 6} y={yPct(g) + 4} className="axis">
            {g * 100}%
          </text>
          <text x={pad.l - 6} y={yPct(g) + 4} textAnchor="end" className="axis">
            {Math.round(g * maxTotal)}
          </text>
        </g>
      ))}
      {points.map((p, i) => {
        let y = pad.t + ih;
        return (
          <g key={i}>
            {ORDER.map((k) => {
              const h = (p.counts[k] / maxTotal) * ih;
              y -= h;
              return h > 0 ? <rect key={k} x={x(i) - bw / 2} y={y} width={bw} height={h} fill={STATUS_COLOR[k]} rx="2" /> : null;
            })}
            <text x={x(i)} y={H - pad.b + 18} textAnchor="middle" className="axis strong">
              v{p.version}
            </text>
            <title>{`${p.name}: ${p.counts.PASSED} đạt, ${p.counts.FAILED} không đạt, tỷ lệ đạt ${fmtPct(p.passRate)}`}</title>
          </g>
        );
      })}
      {line && <polyline points={line} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinejoin="round" />}
      {points.map((p, i) =>
        p.passRate === null ? null : (
          <g key={`d${i}`}>
            <circle cx={x(i)} cy={yPct(p.passRate)} r="5" fill="#fff" stroke="#2563eb" strokeWidth="3" />
            <text x={x(i)} y={yPct(p.passRate) - 10} textAnchor="middle" className="axis pct">
              {(p.passRate * 100).toFixed(1)}%
            </text>
          </g>
        ),
      )}
      <text x={pad.l} y={H - 6} className="axis">
        Cột: số ca theo trạng thái · Đường xanh: tỷ lệ đạt
      </text>
    </svg>
  );
}

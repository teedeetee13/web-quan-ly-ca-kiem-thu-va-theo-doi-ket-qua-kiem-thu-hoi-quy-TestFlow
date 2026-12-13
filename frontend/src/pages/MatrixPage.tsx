import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { STATUS_COLOR, TrendChart } from '../components/charts';
import { ErrorBox, PriorityBadge } from '../components/ui';
import { STATUS_LABEL, fmtPct } from '../labels';
import type { Matrix, Trend } from '../types';

const TREND: Record<Trend, { label: string; cls: string; hint: string }> = {
  regressed: { label: 'Thụt lùi', cls: 'st-failed', hint: 'Lần gần nhất Không đạt, trước đó từng Đạt' },
  flaky: { label: 'Chập chờn', cls: 'flaky', hint: 'Đổi qua lại Đạt/Không đạt từ 3 lần trở lên' },
  'stable-fail': { label: 'Luôn lỗi', cls: 'st-failed-soft', hint: 'Chưa lần nào Đạt' },
  recovered: { label: 'Đã sửa', cls: 'st-passed', hint: 'Lần gần nhất Đạt, trước đó từng Không đạt' },
  'stable-pass': { label: 'Ổn định', cls: 'st-untested', hint: 'Luôn Đạt' },
  new: { label: 'Chưa có KQ', cls: 'st-untested', hint: 'Chưa có kết quả Đạt/Không đạt' },
};
const TREND_ORDER: Trend[] = ['regressed', 'flaky', 'stable-fail', 'recovered', 'stable-pass', 'new'];

/** Ma trận hồi quy: mỗi hàng là một ca, mỗi cột là một đợt (cũ → mới); nhìn theo hàng thấy ngay ca nào hay hỏng. */
export default function MatrixPage() {
  const projectId = Number(useParams().projectId);
  const [data, setData] = useState<Matrix | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [filter, setFilter] = useState<Trend | 'problem' | ''>('');

  useEffect(() => {
    api<Matrix>('GET', `/projects/${projectId}/matrix`).then(setData).catch(setError);
  }, [projectId]);

  const rows = useMemo(() => {
    if (!data) return [];
    const list =
      filter === ''
        ? data.rows
        : filter === 'problem'
          ? data.rows.filter((r) => ['regressed', 'flaky', 'stable-fail'].includes(r.trend))
          : data.rows.filter((r) => r.trend === filter);
    return [...list].sort((a, b) => TREND_ORDER.indexOf(a.trend) - TREND_ORDER.indexOf(b.trend) || a.code.localeCompare(b.code));
  }, [data, filter]);

  return (
    <>
      <div className="breadcrumb">
        <Link to="/projects">Dự án</Link> / <Link to={`/projects/${projectId}`}>{data?.project.name}</Link> /{' '}
        <span>Ma trận hồi quy</span>
      </div>
      <div className="page-head">
        <div>
          <h1>Ma trận hồi quy</h1>
          <p className="muted">
            Trạng thái từng ca qua {data?.columns.length ?? '…'} đợt gần nhất. Nhìn theo hàng để thấy ca nào thụt lùi hoặc
            chập chờn giữa các phiên bản.
          </p>
        </div>
        <div className="row-actions">
          <Link className="btn ghost" to={`/projects/${projectId}/runs`}>
            Các đợt của dự án
          </Link>
        </div>
      </div>
      <ErrorBox error={error} />

      {data && data.columns.length === 0 && <div className="panel muted">Dự án chưa có đợt kiểm thử nào.</div>}

      {data && data.columns.length > 0 && (
        <>
          <section className="panel">
            <h2>Xu hướng chất lượng qua các phiên bản</h2>
            <TrendChart points={data.columns} />
          </section>

          <div className="kpis" style={{ marginTop: 16 }}>
            <button className={`kpi btn-kpi${filter === '' ? ' selected' : ''}`} onClick={() => setFilter('')}>
              <div>
                <div className="kpi-value">{data.summary.cases}</div>
                <div className="kpi-label">Ca đã từng chạy</div>
              </div>
            </button>
            <button className={`kpi btn-kpi danger${filter === 'regressed' ? ' selected' : ''}`} onClick={() => setFilter('regressed')}>
              <div>
                <div className="kpi-value">{data.summary.regressed}</div>
                <div className="kpi-label">Thụt lùi</div>
              </div>
            </button>
            <button className={`kpi btn-kpi warn${filter === 'flaky' ? ' selected' : ''}`} onClick={() => setFilter('flaky')}>
              <div>
                <div className="kpi-value">{data.summary.flaky}</div>
                <div className="kpi-label">Chập chờn</div>
              </div>
            </button>
            <button className={`kpi btn-kpi${filter === 'problem' ? ' selected' : ''}`} onClick={() => setFilter('problem')}>
              <div>
                <div className="kpi-value">{data.summary.regressed + data.summary.flaky + data.summary.stableFail}</div>
                <div className="kpi-label">Cần chú ý (gồm luôn lỗi)</div>
              </div>
            </button>
          </div>

          <section className="panel matrix-panel" style={{ marginTop: 16 }}>
            <div className="panel-head">
              <h2>Chi tiết theo ca {filter && <span className="muted small">· đang lọc</span>}</h2>
              <div className="legend inline">
                {(['PASSED', 'FAILED', 'BLOCKED', 'UNTESTED'] as const).map((s) => (
                  <span key={s}>
                    <span className="swatch" style={{ background: STATUS_COLOR[s] }} />
                    {STATUS_LABEL[s]}
                  </span>
                ))}
                <span>
                  <span className="swatch-empty" /> Không có trong đợt
                </span>
              </div>
            </div>
            <div className="matrix-scroll">
              <table className="matrix">
                <thead>
                  <tr>
                    <th className="sticky">Ca kiểm thử</th>
                    {data.columns.map((c) => (
                      <th key={c.id} className="mcol">
                        <Link to={`/runs/${c.id}/report`} title={c.name}>
                          v{c.version}
                        </Link>
                        <div className="muted small">{fmtPct(c.passRate)}</div>
                      </th>
                    ))}
                    <th>Xu hướng</th>
                    <th className="num">Tỷ lệ đạt</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={`${r.testCaseId ?? r.code}`}>
                      <td className="sticky">
                        {r.testCaseId ? (
                          <Link className="mono" to={`/cases/${r.testCaseId}`}>
                            {r.code}
                          </Link>
                        ) : (
                          <span className="mono" title="Ca gốc đã bị xoá, lịch sử vẫn được giữ">
                            {r.code} †
                          </span>
                        )}{' '}
                        <PriorityBadge value={r.priority} />
                        <div className="small cell-title">{r.title}</div>
                      </td>
                      {r.cells.map((c, i) => (
                        <td key={i} className="mcell">
                          <span
                            className={`mbox${c ? '' : ' empty'}`}
                            style={c ? { background: STATUS_COLOR[c] } : undefined}
                            title={`${data.columns[i].name}: ${c ? STATUS_LABEL[c] : 'không có trong đợt'}`}
                          />
                        </td>
                      ))}
                      <td>
                        <span className={`badge ${TREND[r.trend].cls}`} title={TREND[r.trend].hint}>
                          {TREND[r.trend].label}
                        </span>
                      </td>
                      <td className="num">{fmtPct(r.passRate)}</td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={data.columns.length + 3} className="muted">
                        Không có ca nào thuộc nhóm này.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Donut } from '../components/charts';
import { ErrorBox, PriorityBadge, RunStatusBadge, StatusBar } from '../components/ui';
import { fmtDate, fmtPct } from '../labels';
import type { Dashboard } from '../types';

/** Trang đầu sau khi đăng nhập: bức tranh chung về chất lượng và việc cần làm tiếp. */
export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api<Dashboard>('GET', '/dashboard').then(setData).catch(setError);
  }, []);

  const open = data?.recentRuns.filter((r) => r.status === 'OPEN') ?? [];

  return (
    <>
      <div className="hero">
        <div>
          <div className="hero-eyebrow">Bảng điều khiển</div>
          <h1 className="hero-title">Xin chào, {user?.fullName}</h1>
          <p className="hero-sub">
            Theo dõi chất lượng qua từng phiên bản: đợt đang chạy, kết quả gần đây và những ca vừa bị thụt lùi.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="btn light" to="/projects">
            Dự án kiểm thử
          </Link>
          <Link className="btn outline-light" to="/runs">
            Đợt kiểm thử
          </Link>
        </div>
      </div>
      <ErrorBox error={error} />

      {data && (
        <>
          <div className="kpis">
            <Kpi label="Dự án đang hoạt động" value={data.totals.projects} icon="📁" />
            <Kpi label="Ca kiểm thử" value={data.totals.cases} icon="🧪" />
            <Kpi label="Đợt kiểm thử" value={data.totals.runs} icon="🔁" />
            <Kpi label="Đợt đang mở" value={data.totals.openRuns} icon="▶" accent />
            <Kpi label="Ca thụt lùi cần xử lý" value={data.regressions.length} icon="⚠" danger={data.regressions.length > 0} />
          </div>

          <div className="dash-grid">
            <section className="panel">
              <h2>Ca thụt lùi cần xử lý</h2>
              <p className="muted small" style={{ marginBottom: 12 }}>
                So sánh đợt đã đóng mới nhất của mỗi dự án với đợt liền trước: trước Đạt, nay Không đạt.
              </p>
              {data.regressions.length === 0 ? (
                <div className="empty-ok">✓ Không có ca thụt lùi ở các đợt đã đóng mới nhất.</div>
              ) : (
                <ul className="reg-list">
                  {data.regressions.map((r) => (
                    <li key={r.runCaseId}>
                      <div>
                        <Link className="mono" to={`/runs/${r.run.id}?rc=${r.runCaseId}`}>
                          {r.code}
                        </Link>{' '}
                        <PriorityBadge value={r.priority} />
                        <div className="small">{r.title}</div>
                        <div className="muted small">
                          {r.project.name} · v{r.previousRun.version} Đạt → v{r.run.version} Không đạt
                        </div>
                      </div>
                      <Link className="btn ghost sm" to={`/runs/${r.run.id}/report`}>
                        Thống kê ›
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <h2>Toàn bộ kết quả đã ghi</h2>
              <Donut counts={data.results} label="lượt ca" />
            </section>
          </div>

          <section className="panel" style={{ marginTop: 16 }}>
            <div className="panel-head">
              <h2>Đợt kiểm thử gần đây</h2>
              {open.length > 0 && <span className="badge blue">{open.length} đợt đang mở</span>}
            </div>
            <table className="table flat">
              <thead>
                <tr>
                  <th>Đợt</th>
                  <th>Dự án</th>
                  <th>Trạng thái</th>
                  <th style={{ width: '26%' }}>Kết quả</th>
                  <th className="num">Tiến độ</th>
                  <th className="num">Tỷ lệ đạt</th>
                </tr>
              </thead>
              <tbody>
                {data.recentRuns.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link to={`/runs/${r.id}`}>
                        <b>{r.name}</b>
                      </Link>{' '}
                      <span className="mono small">v{r.version}</span>
                      <div className="muted small">{fmtDate(r.createdAt)}</div>
                    </td>
                    <td>
                      <Link to={`/projects/${r.project.id}/matrix`}>{r.project.name}</Link>
                    </td>
                    <td>
                      <RunStatusBadge value={r.status} />
                    </td>
                    <td>
                      <StatusBar stats={r.stats} />
                    </td>
                    <td className="num">
                      {r.stats.executed}/{r.stats.total}
                    </td>
                    <td className="num">
                      <b>{fmtPct(r.stats.passRate)}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
}

function Kpi({ label, value, icon, accent, danger }: { label: string; value: number; icon: string; accent?: boolean; danger?: boolean }) {
  return (
    <div className={`kpi${accent ? ' accent' : ''}${danger ? ' danger' : ''}`}>
      <span className="kpi-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <div className="kpi-value">{value}</div>
        <div className="kpi-label">{label}</div>
      </div>
    </div>
  );
}

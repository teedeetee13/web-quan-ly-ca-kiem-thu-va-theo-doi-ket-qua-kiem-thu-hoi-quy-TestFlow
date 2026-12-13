import { useState } from 'react';
import { NavLink, Outlet, useLocation, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { ROLE_LABEL } from '../labels';
import { ErrorBox, Field, Modal, PasswordInput } from './ui';

export default function Layout() {
  const { user, logout } = useAuth();
  const [pwOpen, setPwOpen] = useState(false);
  const { pathname } = useLocation();
  const { projectId } = useParams();

  const inRuns = pathname.startsWith('/runs') || /^\/projects\/\d+\/runs/.test(pathname);
  const inUsers = pathname.startsWith('/users');
  const inProjectsRoot = pathname === '/projects';
  const isNewCase = /^\/projects\/\d+\/cases\/new$/.test(pathname);
  const isNewRun = /^\/projects\/\d+\/runs\/new$/.test(pathname);
  const isProjectRuns = /^\/projects\/\d+\/runs$/.test(pathname);
  const isProjectCases = /^\/projects\/\d+$/.test(pathname);
  const isMatrix = /^\/projects\/\d+\/matrix$/.test(pathname);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">✓</span>
          <div>
            <div>TestFlow</div>
            <div className="brand-sub">Kiểm thử hồi quy</div>
          </div>
        </div>

        <nav>
          <div className="nav-group">Không gian làm việc</div>
          <NavLink to="/dashboard">
            <span className="nav-item-label">
              <IconGauge /> Bảng điều khiển
            </span>
          </NavLink>
          <NavLink to="/projects" className={() => (inProjectsRoot ? 'active' : '')}>
            <span className="nav-item-label">
              <IconFolder /> Dự án kiểm thử
            </span>
          </NavLink>
          <NavLink to="/runs" className={() => (pathname === '/runs' || pathname.startsWith('/runs/') ? 'active' : '')}>
            <span className="nav-item-label">
              <IconPlay /> Đợt kiểm thử &amp; thống kê
            </span>
          </NavLink>

          {projectId && (
            <>
              <div className="nav-group">Dự án #{projectId}</div>
              <NavLink to={`/projects/${projectId}`} className={() => (isProjectCases ? 'active' : '')}>
                <span className="nav-item-label">
                  <IconList /> Bộ &amp; Ca kiểm thử
                </span>
              </NavLink>
              <NavLink to={`/projects/${projectId}/cases/new`} className={() => (isNewCase ? 'active' : '')}>
                <span className="nav-item-label">
                  <IconPlus /> Thêm ca mới
                </span>
              </NavLink>
              <NavLink to={`/projects/${projectId}/matrix`} className={() => (isMatrix ? 'active' : '')}>
                <span className="nav-item-label">
                  <IconGrid /> Ma trận hồi quy
                </span>
              </NavLink>
              <NavLink to={`/projects/${projectId}/runs`} className={() => (isProjectRuns ? 'active' : '')}>
                <span className="nav-item-label">
                  <IconHistory /> Đợt của dự án
                </span>
              </NavLink>
              <NavLink to={`/projects/${projectId}/runs/new`} className={() => (isNewRun ? 'active' : '')}>
                <span className="nav-item-label">
                  <IconBolt /> Tạo đợt hồi quy
                </span>
              </NavLink>
            </>
          )}

          {user?.role === 'ADMIN' && (
            <>
              <div className="nav-group">Quản trị hệ thống</div>
              <NavLink to="/users" className={() => (inUsers ? 'active' : '')}>
                <span className="nav-item-label">
                  <IconUsers /> Quản lý tài khoản
                </span>
                <small>Admin</small>
              </NavLink>
            </>
          )}

          <div className="nav-group">Tiện ích</div>
          <a href="/api/docs" target="_blank" rel="noreferrer">
            <span className="nav-item-label">
              <IconBook /> Tài liệu API
            </span>
            <small>↗</small>
          </a>
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-user-pill">
            <span className={`dot dot-${user?.role}`} />
            <span>{user ? ROLE_LABEL[user.role] : ''}</span>
          </div>
          <div>TestFlow v1.0</div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-hint muted small">
            {pathname === '/dashboard'
              ? 'Tổng quan chất lượng các dự án và những ca vừa thụt lùi'
              : isMatrix
                ? 'Trạng thái từng ca qua các phiên bản: phát hiện ca thụt lùi, chập chờn'
                : inRuns
              ? 'Theo dõi đợt chạy, ghi nhận kết quả và đối chiếu hồi quy'
              : inUsers
                ? 'Quản trị người dùng và phân quyền hệ thống'
                : 'Quản lý dự án, bộ kiểm thử và các ca kiểm thử thủ công'}
          </div>
          <div className="user-box">
            <div>
              <div className="user-name">{user?.fullName}</div>
              <div className="muted small">
                {user?.email} · <span className={`role role-${user?.role}`}>{user && ROLE_LABEL[user.role]}</span>
              </div>
            </div>
            <button className="btn ghost sm" onClick={() => setPwOpen(true)}>
              Đổi mật khẩu
            </button>
            <button className="btn ghost sm" onClick={logout}>
              Đăng xuất
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>

      {pwOpen && <ChangePasswordModal onClose={() => setPwOpen(false)} />}
    </div>
  );
}

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const IconFolder = () => <Svg><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /></Svg>;
const IconPlay = () => <Svg><polygon points="6 4 20 12 6 20 6 4" /></Svg>;
const IconList = () => <Svg><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></Svg>;
const IconPlus = () => <Svg><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></Svg>;
const IconHistory = () => <Svg><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></Svg>;
const IconBolt = () => <Svg><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></Svg>;
const IconUsers = () => <Svg><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Svg>;
const IconGauge = () => <Svg><path d="M12 14l4-4" /><path d="M3.3 19a10 10 0 1 1 17.4 0" /><circle cx="12" cy="14" r="1.5" /></Svg>;
const IconGrid = () => <Svg><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></Svg>;
const IconBook = () => <Svg><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></Svg>;

function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (form.newPassword !== form.confirm) return setError('Mật khẩu nhập lại không khớp');
    setBusy(true);
    setError(null);
    try {
      await api('PATCH', '/auth/password', {
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      setDone(true);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Đổi mật khẩu" onClose={onClose} onSubmit={submit} busy={busy}>
      <ErrorBox error={error} />
      {done && <div className="alert success">Đã đổi mật khẩu.</div>}
      <Field label="Mật khẩu hiện tại">
        <PasswordInput
          value={form.currentPassword}
          onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
          autoFocus
        />
      </Field>
      <Field label="Mật khẩu mới" hint="8–72 ký tự, gồm cả chữ và số">
        <PasswordInput
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
        />
      </Field>
      <Field label="Nhập lại mật khẩu mới">
        <PasswordInput
          value={form.confirm}
          onChange={(e) => setForm({ ...form, confirm: e.target.value })}
        />
      </Field>
    </Modal>
  );
}

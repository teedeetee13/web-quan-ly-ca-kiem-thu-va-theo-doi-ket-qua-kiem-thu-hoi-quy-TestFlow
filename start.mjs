/**
 * Khởi động toàn bộ TestFlow chỉ bằng 1 lệnh:
 *   node start.mjs           (hoặc bấm đúp CHAY_TESTFLOW.bat trên Windows)
 *   node start.mjs --seed    (nạp lại dữ liệu mẫu demo từ đầu)
 */
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.join(ROOT, 'backend');
const FRONTEND = path.join(ROOT, 'frontend');
const FORCE_SEED = process.argv.includes('--seed');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function log(tag, msg) {
  console.log(`[${tag}] ${msg}`);
}

/**
 * Cổng có đang mở không. Thử cả IPv4 lẫn IPv6 vì trên Windows, Vite nghe ở "localhost"
 * thường chỉ mở trên ::1, nên nếu chỉ thử 127.0.0.1 sẽ tưởng giao diện chưa chạy.
 */
async function checkPort(port) {
  for (const host of ['127.0.0.1', '::1']) {
    if (await checkPortOn(port, host)) return true;
  }
  return false;
}

function checkPortOn(port, host) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function waitForPort(port, label, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await checkPort(port)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Quá thời gian chờ ${label} tại cổng ${port}`);
}

function runSync(cmd, args, cwd, label) {
  const res = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: isWin });
  if (res.status !== 0) {
    throw new Error(`${label} thất bại (mã thoát ${res.status ?? 'null'})`);
  }
}

function spawnTagged(tag, cmd, args, cwd, onLine) {
  const child = spawn(cmd, args, { cwd, shell: isWin, stdio: ['ignore', 'pipe', 'pipe'] });
  const pipeLines = (stream, out) => {
    let buf = '';
    stream.on('data', (chunk) => {
      buf += chunk.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? '';
      for (const line of lines) {
        if (line.trim()) out.write(`[${tag}] ${line}\n`);
        onLine?.(line);
      }
    });
  };
  pipeLines(child.stdout, process.stdout);
  pipeLines(child.stderr, process.stderr);
  child.on('exit', (code, signal) => {
    log(tag, `Tiến trình đã dừng (code=${code ?? 'null'}, signal=${signal ?? 'none'})`);
  });
  return child;
}

function openBrowser(url) {
  if (isWin) {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

/** Các tiến trình con đã bật; được tắt hết khi nhấn Ctrl+C hoặc khi khởi động gặp lỗi. */
const children = [];

function stopChildren() {
  for (const c of children) {
    if (!c.pid || c.exitCode !== null || c.signalCode !== null) continue;
    if (isWin) {
      spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      c.kill('SIGTERM');
    }
  }
}

async function main() {
  log('TestFlow', 'Đang kiểm tra môi trường...');

  // 1. Tạo .env nếu chưa có
  const envFile = path.join(BACKEND, '.env');
  const envExample = path.join(BACKEND, '.env.example');
  if (!existsSync(envFile) && existsSync(envExample)) {
    copyFileSync(envExample, envFile);
    log('TestFlow', 'Đã tạo backend/.env từ .env.example');
  }

  // 2. Cài dependencies nếu thiếu node_modules
  if (!existsSync(path.join(BACKEND, 'node_modules'))) {
    log('TestFlow', 'Lần đầu chạy: đang cài thư viện backend...');
    runSync(npmCmd, ['install'], BACKEND, 'Cài đặt backend');
  }
  if (!existsSync(path.join(FRONTEND, 'node_modules'))) {
    log('TestFlow', 'Lần đầu chạy: đang cài thư viện frontend...');
    runSync(npmCmd, ['install'], FRONTEND, 'Cài đặt frontend');
  }

  let stopping = false;
  const cleanup = async () => {
    if (stopping) return;
    stopping = true;
    log('TestFlow', 'Đang tắt các dịch vụ...');
    // Ctrl+C được gửi tới mọi tiến trình trong cửa sổ: cho PostgreSQL vài giây để tự tắt êm
    // (ghi xong dữ liệu), rồi mới buộc dừng những tiến trình còn sót.
    const deadline = Date.now() + 8_000;
    while (Date.now() < deadline && children.some((c) => c.exitCode === null && c.signalCode === null)) {
      await new Promise((r) => setTimeout(r, 200));
    }
    stopChildren();
    process.exit(0);
  };
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  // 3. Khởi động PostgreSQL nhúng (nếu cổng 5433 chưa mở)
  if (!(await checkPort(5433))) {
    log('DB', 'Đang khởi động PostgreSQL nhúng (cổng 5433)...');
    // Cổng mở chưa có nghĩa là CSDL nhận kết nối (sau lần tắt đột ngột, PostgreSQL cần vài giây
    // để phục hồi). dev-db.mjs chỉ in dòng "PostgreSQL đang chạy" khi CSDL đã thực sự sẵn sàng.
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Quá thời gian chờ PostgreSQL sẵn sàng')), 120_000);
      const db = spawnTagged('DB', npmCmd, ['run', 'db:start'], BACKEND, (line) => {
        if (line.includes('PostgreSQL đang chạy')) {
          clearTimeout(timer);
          resolve();
        }
      });
      db.once('exit', () => {
        clearTimeout(timer);
        reject(new Error('PostgreSQL nhúng không khởi động được (xem các dòng [DB] ở trên)'));
      });
      children.push(db);
    });
  } else {
    log('DB', 'PostgreSQL đã chạy sẵn tại cổng 5433.');
  }

  // 4. Migrate & Seed tự động nếu cần. Thử lại vài lần phòng khi CSDL chạy sẵn vẫn đang khởi động.
  log('DB', 'Đang đồng bộ cấu trúc CSDL...');
  for (let attempt = 1; ; attempt++) {
    try {
      runSync(npmCmd, ['run', 'db:deploy'], BACKEND, 'Prisma migrate deploy');
      break;
    } catch (err) {
      if (attempt >= 5) throw err;
      log('DB', `CSDL chưa sẵn sàng, thử lại sau 3 giây (lần ${attempt}/5)...`);
      await new Promise((r) => setTimeout(r, 3_000));
    }
  }

  if (FORCE_SEED) {
    log('DB', 'Đang nạp dữ liệu mẫu...');
    runSync(npmCmd, ['run', 'db:seed'], BACKEND, 'Prisma seed');
  } else {
    // Kiểm tra nhanh xem bảng User đã có dữ liệu chưa (lần chạy đầu tiên thì chưa có)
    const checkUser = spawnSync(
      'node',
      ['-e', "const{PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.user.count().then(c=>{console.log(c);return p.$disconnect()}).catch(()=>process.exit(1))"],
      { cwd: BACKEND, encoding: 'utf8' },
    );
    if (checkUser.status === 0 && Number(checkUser.stdout.trim()) === 0) {
      log('DB', 'CSDL chưa có tài khoản, đang nạp dữ liệu mẫu...');
      runSync(npmCmd, ['run', 'db:seed'], BACKEND, 'Prisma seed');
    }
  }

  // 5. Khởi động Backend & Frontend
  if (await checkPort(3000)) {
    throw new Error('Cổng 3000 đang bị chiếm bởi một tiến trình cũ. Hãy tắt cửa sổ terminal cũ (hoặc chạy: taskkill /F /IM node.exe) rồi thử lại.');
  }
  if (await checkPort(5173)) {
    throw new Error('Cổng 5173 đang bị chiếm bởi một tiến trình cũ. Hãy tắt cửa sổ terminal cũ (hoặc chạy: taskkill /F /IM node.exe) rồi thử lại.');
  }
  log('API', 'Đang khởi động NestJS API (cổng 3000)...');
  children.push(spawnTagged('API', npmCmd, ['run', 'start:dev'], BACKEND));

  log('WEB', 'Đang khởi động giao diện React (cổng 5173)...');
  children.push(spawnTagged('WEB', npmCmd, ['run', 'dev', '--', '--strictPort'], FRONTEND));

  await Promise.all([
    waitForPort(3000, 'NestJS API', 90_000),
    waitForPort(5173, 'Vite Frontend', 60_000),
  ]);

  console.log('\n====================================================');
  console.log('  TestFlow đã sẵn sàng!');
  console.log('  - Giao diện:  http://localhost:5173');
  console.log('  - API Docs:   http://localhost:3000/api/docs');
  console.log('  - Tài khoản:  admin@testflow.local  / Admin@123');
  console.log('                tester@testflow.local / Tester@123');
  console.log('  Nhấn Ctrl+C trong cửa sổ này để dừng toàn bộ.');
  console.log('====================================================\n');

  openBrowser('http://localhost:5173');
}

main().catch((err) => {
  console.error('\n[LỖI]', err.message);
  stopChildren(); // không để PostgreSQL, API, Vite chạy ngầm sau khi báo lỗi
  process.exit(1);
});

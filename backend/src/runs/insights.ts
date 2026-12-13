import { Priority, ResultStatus } from '@prisma/client';
import { computeStats } from './runs.service';

/** Một ca trong một đợt, rút gọn cho ma trận hồi quy. */
export interface MatrixInput {
  runId: number;
  testCaseId: number | null;
  code: string;
  title: string;
  priority: Priority;
  status: ResultStatus;
}

export interface MatrixRun {
  id: number;
  name: string;
  version: string;
}

/** Xu hướng của một ca qua các đợt. */
export type Trend = 'stable-pass' | 'stable-fail' | 'regressed' | 'recovered' | 'flaky' | 'new';

/**
 * Ma trận hồi quy (BR17): hàng là ca, cột là các đợt theo thứ tự thời gian, ô là trạng thái của ca trong đợt
 * (null nếu ca không nằm trong đợt). Ca được ghép theo ca gốc; ca gốc đã xoá thì ghép theo mã ca (giống BR16).
 * Chỉ các trạng thái Đạt/Không đạt được dùng để đánh giá xu hướng:
 *  - flaky (chập chờn): đổi qua lại giữa Đạt và Không đạt từ 3 lần trở lên (VD: Đạt → Không đạt → Đạt → Không đạt)
 *  - regressed: lần gần nhất Không đạt, trước đó từng Đạt;  recovered: lần gần nhất Đạt, trước đó từng Không đạt
 *  - stable-pass / stable-fail: luôn Đạt / luôn Không đạt;  new: chưa có kết quả Đạt/Không đạt nào
 */
export function buildMatrix(runs: MatrixRun[], items: MatrixInput[]) {
  const col = new Map(runs.map((r, i) => [r.id, i]));
  const key = (x: MatrixInput) => (x.testCaseId !== null ? `id:${x.testCaseId}` : `code:${x.code}`);
  const rows = new Map<
    string,
    { testCaseId: number | null; code: string; title: string; priority: Priority; cells: (ResultStatus | null)[] }
  >();
  for (const it of items) {
    const i = col.get(it.runId);
    if (i === undefined) continue;
    let row = rows.get(key(it));
    if (!row) {
      row = { testCaseId: it.testCaseId, code: it.code, title: it.title, priority: it.priority, cells: runs.map(() => null) };
      rows.set(key(it), row);
    }
    // Đợt sau ghi đè thông tin hiển thị, để hàng mang mã và tên mới nhất của ca.
    Object.assign(row, { code: it.code, title: it.title, priority: it.priority });
    row.cells[i] = it.status;
  }

  const result = [...rows.values()].map((r) => {
    const judged = r.cells.filter((c): c is 'PASSED' | 'FAILED' => c === 'PASSED' || c === 'FAILED');
    let flips = 0;
    for (let i = 1; i < judged.length; i++) if (judged[i] !== judged[i - 1]) flips++;
    const last = judged.at(-1);
    let trend: Trend;
    if (!last) trend = 'new';
    else if (flips >= 3) trend = 'flaky';
    else if (flips === 0) trend = last === 'PASSED' ? 'stable-pass' : 'stable-fail';
    else trend = last === 'FAILED' ? 'regressed' : 'recovered';
    const passed = judged.filter((s) => s === 'PASSED').length;
    return { ...r, trend, flips, passRate: judged.length ? passed / judged.length : null };
  });
  result.sort((a, b) => a.code.localeCompare(b.code));

  const columns = runs.map((run, i) => ({
    ...run,
    ...computeStats(result.map((r) => r.cells[i]).filter((c): c is ResultStatus => c !== null)),
  }));
  const summary = {
    cases: result.length,
    flaky: result.filter((r) => r.trend === 'flaky').length,
    regressed: result.filter((r) => r.trend === 'regressed').length,
    stableFail: result.filter((r) => r.trend === 'stable-fail').length,
  };
  return { columns, rows: result, summary };
}

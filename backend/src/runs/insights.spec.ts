import { ResultStatus } from '@prisma/client';
import { MatrixInput, buildMatrix } from './insights';

const runs = [1, 2, 3, 4].map((id) => ({ id, name: `Đợt ${id}`, version: `1.${id}` }));
const item = (runId: number, code: string, status: ResultStatus, testCaseId: number | null = Number(code.slice(1))) =>
  ({ runId, testCaseId, code, title: code, priority: 'HIGH', status }) satisfies MatrixInput;

describe('buildMatrix (BR17: ma trận hồi quy)', () => {
  it('xếp trạng thái theo đợt, ô trống khi ca không có trong đợt; thống kê từng cột', () => {
    const m = buildMatrix(runs, [item(1, 'C1', 'PASSED'), item(3, 'C1', 'FAILED'), item(3, 'C2', 'PASSED')]);
    expect(m.rows.map((r) => r.code)).toEqual(['C1', 'C2']);
    expect(m.rows[0].cells).toEqual(['PASSED', null, 'FAILED', null]);
    expect(m.columns[2].total).toBe(2);
    expect(m.columns[2].passRate).toBe(0.5);
    expect(m.columns[1].total).toBe(0);
  });

  it('phân loại xu hướng: ổn định, thụt lùi, đã sửa, chập chờn, chưa có kết quả', () => {
    const m = buildMatrix(runs, [
      ...['PASSED', 'PASSED', 'PASSED'].map((s, i) => item(i + 1, 'C1', s as ResultStatus)),
      ...['PASSED', 'BLOCKED', 'FAILED'].map((s, i) => item(i + 1, 'C2', s as ResultStatus)),
      ...['FAILED', 'PASSED'].map((s, i) => item(i + 1, 'C3', s as ResultStatus)),
      ...['PASSED', 'FAILED', 'PASSED', 'FAILED'].map((s, i) => item(i + 1, 'C4', s as ResultStatus)),
      item(4, 'C5', 'UNTESTED'),
    ]);
    const trend = Object.fromEntries(m.rows.map((r) => [r.code, r.trend]));
    expect(trend).toEqual({ C1: 'stable-pass', C2: 'regressed', C3: 'recovered', C4: 'flaky', C5: 'new' });
    expect(m.summary).toEqual({ cases: 5, flaky: 1, regressed: 1, stableFail: 0 });
  });

  it('ca gốc đã bị xoá (testCaseId null) vẫn được ghép theo mã ca', () => {
    const m = buildMatrix(runs, [item(1, 'C9', 'PASSED', null), item(2, 'C9', 'FAILED', null)]);
    expect(m.rows).toHaveLength(1);
    expect(m.rows[0].trend).toBe('regressed');
  });
});

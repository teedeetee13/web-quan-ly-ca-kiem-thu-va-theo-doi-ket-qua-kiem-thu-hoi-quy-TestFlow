import { Injectable } from '@nestjs/common';
import { ResultStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from '../projects/projects.service';
import { buildMatrix } from './insights';
import { RunsService, compareRuns, computeStats } from './runs.service';

/** Số đợt gần nhất đưa vào ma trận hồi quy, đủ để thấy xu hướng mà bảng vẫn vừa màn hình. */
const MATRIX_RUNS = 8;

@Injectable()
export class InsightsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projects: ProjectsService,
    private readonly runs: RunsService,
  ) {}

  /** Ma trận hồi quy của một dự án: các ca × các đợt gần nhất (cũ → mới). */
  async matrix(projectId: number) {
    const project = await this.projects.findOne(projectId);
    const runs = (
      await this.prisma.testRun.findMany({
        where: { projectId },
        orderBy: { createdAt: 'desc' },
        take: MATRIX_RUNS,
        select: { id: true, name: true, version: true, status: true, createdAt: true },
      })
    ).reverse();
    const items = await this.prisma.runCase.findMany({
      where: { runId: { in: runs.map((r) => r.id) } },
      select: { runId: true, testCaseId: true, code: true, title: true, priority: true, result: { select: { status: true } } },
    });
    const matrix = buildMatrix(
      runs,
      items.map(({ result, ...rc }) => ({ ...rc, status: result?.status ?? ResultStatus.UNTESTED })),
    );
    return { project: { id: project.id, name: project.name }, ...matrix };
  }

  /** Bảng điều khiển: số liệu tổng, đợt gần đây và các ca thụt lùi ở đợt đã đóng mới nhất của mỗi dự án. */
  async dashboard() {
    const [projects, cases, runs, openRuns, results] = await this.prisma.$transaction([
      this.prisma.project.count({ where: { isArchived: false } }),
      this.prisma.testCase.count({ where: { project: { isArchived: false } } }),
      this.prisma.testRun.count(),
      this.prisma.testRun.count({ where: { status: 'OPEN' } }),
      this.prisma.testResult.groupBy({ by: ['status'], orderBy: { status: 'asc' }, _count: { _all: true } }),
    ]);
    const allResults = Object.fromEntries(
      results.map((r) => [r.status, (r._count as { _all: number })._all]),
    ) as Partial<Record<ResultStatus, number>>;

    const recent = await this.prisma.testRun.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: {
        project: { select: { id: true, name: true } },
        runCases: { select: { result: { select: { status: true } } } },
      },
    });
    const recentRuns = recent.map(({ runCases, ...r }) => ({
      ...r,
      stats: computeStats(runCases.map((rc) => rc.result?.status ?? ResultStatus.UNTESTED)),
    }));

    // Ca thụt lùi: so đợt đã đóng (kết quả đã chốt) mới nhất của mỗi dự án đang hoạt động với đợt liền trước.
    const latestPerProject = await this.prisma.testRun.findMany({
      where: { project: { isArchived: false }, status: 'CLOSED' },
      orderBy: { createdAt: 'desc' },
      distinct: ['projectId'],
      select: { id: true },
    });
    const regressions = [];
    for (const { id } of latestPerProject) {
      const run = await this.runs.findOne(id);
      const prev = await this.runs.findPrevious(run);
      if (!prev) continue;
      const cmp = compareRuns(
        prev.items,
        run.runCases.map((rc) => ({
          runCaseId: rc.id,
          testCaseId: rc.testCaseId,
          code: rc.code,
          title: rc.title,
          priority: rc.priority,
          status: rc.result?.status ?? ResultStatus.UNTESTED,
        })),
      );
      for (const r of cmp.regressions) {
        regressions.push({ ...r, run: { id: run.id, name: run.name, version: run.version }, project: run.project, previousRun: prev.run });
      }
    }

    return {
      totals: { projects, cases, runs, openRuns },
      results: {
        PASSED: allResults.PASSED ?? 0,
        FAILED: allResults.FAILED ?? 0,
        BLOCKED: allResults.BLOCKED ?? 0,
        UNTESTED: allResults.UNTESTED ?? 0,
      },
      recentRuns,
      regressions,
    };
  }
}

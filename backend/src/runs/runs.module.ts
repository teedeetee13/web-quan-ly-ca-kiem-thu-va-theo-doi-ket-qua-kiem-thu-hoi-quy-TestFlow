import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module';
import { RunsController } from './runs.controller';
import { RunsService } from './runs.service';
import { ResultsController } from './results.controller';
import { ResultsService } from './results.service';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';

/** Đợt kiểm thử, ghi kết quả, thống kê và phân tích hồi quy: các nhóm API cùng xoay quanh TestRun. */
@Module({
  imports: [ProjectsModule],
  controllers: [RunsController, ResultsController, ReportsController, InsightsController],
  providers: [RunsService, ResultsService, ReportsService, InsightsService],
})
export class RunsModule {}

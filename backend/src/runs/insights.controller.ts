import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InsightsService } from './insights.service';

@ApiTags('Thống kê')
@ApiBearerAuth()
@Controller()
export class InsightsController {
  constructor(private readonly insights: InsightsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Bảng điều khiển: số liệu tổng, đợt gần đây, ca thụt lùi ở đợt đã đóng mới nhất' })
  dashboard() {
    return this.insights.dashboard();
  }

  @Get('projects/:projectId/matrix')
  @ApiOperation({ summary: 'Ma trận hồi quy: trạng thái từng ca qua các đợt gần nhất, phát hiện ca chập chờn' })
  matrix(@Param('projectId', ParseIntPipe) projectId: number) {
    return this.insights.matrix(projectId);
  }
}

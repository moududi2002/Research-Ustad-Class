// backend/src/fc-batch01/icebreaker/icebreaker.controller.ts
//
// REST API for the Batch-01 live ice-breaker.
//   Public : GET  /api/fc-batch01/icebreaker/:slug
//            POST /api/fc-batch01/icebreaker/:slug/respond
//   Admin  : everything else (JWT)

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { Public } from '@/common/decorators/public.decorator';
import { computeDeviceHash } from '@/common/utils/device-hash.util';
import { IcebreakerService } from './icebreaker.service';
import {
  IcebreakerGotoDto,
  IcebreakerPublicQueryDto,
  IcebreakerRespondDto,
  IcebreakerTimerDto,
  StartIcebreakerDto,
} from './dto/icebreaker.dto';

@Controller('fc-batch01/icebreaker')
export class IcebreakerController {
  constructor(
    private readonly service: IcebreakerService,
    private readonly config: ConfigService,
  ) {}

  /* ---------------- Admin (JWT) ---------------- */

  @UseGuards(JwtAuthGuard)
  @Get()
  list() {
    return { success: true, slugs: this.service.listSlugs() };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':slug/admin')
  async admin(@Param('slug') slug: string) {
    return { success: true, view: await this.service.adminView(slug) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/start')
  async start(@Param('slug') slug: string, @Body() dto: StartIcebreakerDto) {
    return { success: true, view: await this.service.start(slug, dto.durationSec) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/next')
  async next(@Param('slug') slug: string) {
    return { success: true, view: await this.service.next(slug) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/goto')
  async goto(@Param('slug') slug: string, @Body() dto: IcebreakerGotoDto) {
    return { success: true, view: await this.service.goto(slug, dto.index) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/timer')
  async timer(@Param('slug') slug: string, @Body() dto: IcebreakerTimerDto) {
    return { success: true, view: await this.service.setTimer(slug, dto.durationSec) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/close')
  async close(@Param('slug') slug: string) {
    return { success: true, view: await this.service.closeWindow(slug) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/end')
  async end(@Param('slug') slug: string) {
    return { success: true, view: await this.service.end(slug) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/reset')
  async reset(@Param('slug') slug: string) {
    return { success: true, view: await this.service.reset(slug) };
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':slug/responses/:id')
  async hide(@Param('slug') slug: string, @Param('id') id: string) {
    return { success: true, view: await this.service.setHidden(slug, id, true) };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/responses/:id/restore')
  async restore(@Param('slug') slug: string, @Param('id') id: string) {
    return { success: true, view: await this.service.setHidden(slug, id, false) };
  }

  /* ---------------- Public ---------------- */

  /* A whole classroom usually shares one Wi-Fi IP, so the global
     per-IP limit would block students. Reads are cheap; answers get
     a generous limit and are deduplicated per browser token. */

  @Public()
  @SkipThrottle()
  @Get(':slug')
  async get(@Param('slug') slug: string, @Query() q: IcebreakerPublicQueryDto) {
    return { success: true, view: await this.service.publicView(slug, q.clientToken) };
  }

  @Public()
  @Throttle({ default: { limit: 1000, ttl: 60_000 } })
  @Post(':slug/respond')
  async respond(
    @Param('slug') slug: string,
    @Body() dto: IcebreakerRespondDto,
    @Req() req: Request,
  ) {
    const salt = this.config.get<string>('deviceHashSalt') ?? '';
    const view = await this.service.respond(slug, dto, computeDeviceHash(req, salt));
    return { success: true, view };
  }
}

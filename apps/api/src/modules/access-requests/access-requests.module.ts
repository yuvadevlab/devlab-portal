/**
 * @file apps/api/src/modules/access-requests/access-requests.module.ts
 * @description NestJS module providing centralized early-access request persistence and moderation.
 * @module @devlab/portal-api/access-requests
 */

import { Module } from "@nestjs/common";
import { AccessRequestsController } from "./access-requests.controller";
import { AccessRequestsService } from "./access-requests.service";
import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuditModule, AuthModule],
  controllers: [AccessRequestsController],
  providers: [AccessRequestsService],
  exports: [AccessRequestsService],
})
export class AccessRequestsModule {}

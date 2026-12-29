/**
 * @file apps/api/src/modules/notifications/notifications.module.ts
 * @description Global module exporting free-tier email and admin webhook notification services.
 * @module @devlab/portal-api/notifications
 */

import { Global, Module } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";

@Global()
@Module({
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}

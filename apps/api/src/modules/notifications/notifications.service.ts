/**
 * @file apps/api/src/modules/notifications/notifications.service.ts
 * @description Provider-agnostic free-tier outbound email (Resend REST API) and admin webhook alerts (Discord).
 * Gracefully falls back to structured logging when provider credentials are not configured.
 * @module @devlab/portal-api/notifications
 */

import { Injectable } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import { ContentType, HttpHeader, HttpMethod } from "../../common/constants/enums";

export interface OutboundEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface AdminAlertInput {
  title: string;
  message: string;
  fields?: ReadonlyArray<{ name: string; value: string; inline?: boolean }>;
}

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM_ADDRESS = "DevLab Portal <onboarding@resend.dev>";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger("NotificationsService");

  async sendEmail(input: OutboundEmailInput): Promise<{ sent: boolean; provider: string }> {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.EMAIL_FROM?.trim() || DEFAULT_FROM_ADDRESS;

    if (!apiKey) {
      this.logger.info(
        `[sendEmail] RESEND_API_KEY unset — logged email to=${input.to} subject="${input.subject}"`,
      );
      return { sent: false, provider: "log" };
    }

    try {
      const response = await fetch(RESEND_API_URL, {
        method: HttpMethod.POST,
        headers: {
          [HttpHeader.AUTHORIZATION]: `Bearer ${apiKey}`,
          [HttpHeader.CONTENT_TYPE]: ContentType.APPLICATION_JSON,
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => "");
        this.logger.error(`[sendEmail] Resend returned ${response.status}: ${errorBody}`);
        return { sent: false, provider: "resend" };
      }

      this.logger.info(`[sendEmail] Delivered email to=${input.to} via Resend`);
      return { sent: true, provider: "resend" };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`[sendEmail] Failed to deliver email: ${message}`);
      return { sent: false, provider: "resend" };
    }
  }

  async sendAdminAlert(input: AdminAlertInput): Promise<{ sent: boolean; provider: string }> {
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();

    if (!webhookUrl) {
      this.logger.info(
        `[sendAdminAlert] DISCORD_WEBHOOK_URL unset — ${input.title}: ${input.message}`,
      );
      return { sent: false, provider: "log" };
    }

    try {
      const response = await fetch(webhookUrl, {
        method: HttpMethod.POST,
        headers: { [HttpHeader.CONTENT_TYPE]: ContentType.APPLICATION_JSON },
        body: JSON.stringify({
          embeds: [
            {
              title: input.title,
              description: input.message,
              color: 0x5ed8a9,
              fields: input.fields ?? [],
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });

      if (!response.ok) {
        this.logger.error(`[sendAdminAlert] Discord webhook returned ${response.status}`);
        return { sent: false, provider: "discord" };
      }

      return { sent: true, provider: "discord" };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`[sendAdminAlert] Failed to send alert: ${message}`);
      return { sent: false, provider: "discord" };
    }
  }
}

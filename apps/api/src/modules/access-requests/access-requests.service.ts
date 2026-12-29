/**
 * @file apps/api/src/modules/access-requests/access-requests.service.ts
 * @description Persists centralized early-access requests, enforces honeypot filtering,
 * records audit events, and dispatches free confirmation emails & admin alerts.
 * @module @devlab/portal-api/access-requests
 */

import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { NotificationsService } from "../notifications/notifications.service";
import { AccessRequestStatus, AuditAction, AuditTargetType } from "../../common/constants/enums";

export interface SubmitAccessRequestInput {
  appId: string;
  name: string;
  email: string;
  primaryGoal?: string;
  notes?: string;
  company_url_catch?: string;
  sourceIp?: string;
}

export interface ListAccessRequestsFilter {
  appId?: string;
  status?: AccessRequestStatus;
}

export interface ReviewAccessRequestInput {
  id: string;
  status: AccessRequestStatus;
  reviewerId: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class AccessRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  async submit(input: SubmitAccessRequestInput) {
    // Silent drop for bots populating the hidden honeypot field
    if (input.company_url_catch && input.company_url_catch.trim().length > 0) {
      return { success: true, queued: true };
    }

    const appId = (input.appId || "").trim().toLowerCase();
    const name = (input.name || "").trim();
    const email = (input.email || "").trim().toLowerCase();

    if (!appId || appId.length > 64) {
      throw new BadRequestException("Valid appId is required");
    }
    if (name.length < 2 || name.length > 100) {
      throw new BadRequestException("Name must be between 2 and 100 characters");
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 150) {
      throw new BadRequestException("Valid email address is required");
    }

    const record = await this.prisma.accessRequest.create({
      data: {
        appId,
        name,
        email,
        primaryGoal: input.primaryGoal?.trim().slice(0, 80) || null,
        notes: input.notes?.trim().slice(0, 500) || null,
        sourceIp: input.sourceIp || null,
        status: AccessRequestStatus.PENDING,
      },
    });

    void this.notifications.sendAdminAlert({
      title: `New Access / Demo Request — ${appId}`,
      message: `${name} (${email}) submitted a request.`,
      fields: [
        { name: "App", value: appId, inline: true },
        { name: "Status", value: record.status, inline: true },
        ...(record.primaryGoal ? [{ name: "Primary Goal", value: record.primaryGoal }] : []),
      ],
    });

    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "yuva.devlab@gmail.com";
    const portalOrigin = process.env.PORTAL_ORIGIN || "https://portal-yuvadevlab.vercel.app";

    void this.notifications.sendEmail({
      to: adminEmail,
      subject: `[Action Required] New ${appId} access request from ${name}`,
      text: `New access / demo request\n\nApp: ${appId}\nName: ${name}\nEmail: ${email}\nGoal: ${record.primaryGoal || "—"}\nNotes: ${record.notes || "—"}\n\nReview in Portal: ${portalOrigin}/access-requests`,
      html: `<p><strong>New access / demo request</strong></p><ul><li><strong>App:</strong> ${escapeHtml(appId)}</li><li><strong>Name:</strong> ${escapeHtml(name)}</li><li><strong>Email:</strong> ${escapeHtml(email)}</li><li><strong>Goal:</strong> ${escapeHtml(record.primaryGoal || "—")}</li><li><strong>Notes:</strong> ${escapeHtml(record.notes || "—")}</li></ul><p><a href="${escapeHtml(portalOrigin)}/access-requests">Review in DevLab Portal</a></p>`,
    });

    void this.notifications.sendEmail({
      to: email,
      subject: `We received your access request for ${appId}`,
      text: `Hi ${name},\n\nThank you for your interest in ${appId}. We received your access / demo request and will follow up soon.\n\n— Yuva DevLab`,
      html: `<p>Hi ${escapeHtml(name)},</p><p>Thank you for your interest in <strong>${escapeHtml(appId)}</strong>. We received your access / demo request and will follow up soon.</p><p>— Yuva DevLab</p>`,
    });

    return {
      success: true,
      id: record.id,
      status: record.status,
      message: "Access request registered successfully",
    };
  }

  async list(filter: ListAccessRequestsFilter) {
    return this.prisma.accessRequest.findMany({
      where: {
        ...(filter.appId ? { appId: filter.appId.trim().toLowerCase() } : {}),
        ...(filter.status ? { status: filter.status } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  async review(input: ReviewAccessRequestInput) {
    const existing = await this.prisma.accessRequest.findUnique({ where: { id: input.id } });
    if (!existing) {
      throw new NotFoundException("Access request not found");
    }

    const updated = await this.prisma.accessRequest.update({
      where: { id: input.id },
      data: {
        status: input.status,
        reviewedBy: input.reviewerId,
        reviewedAt: new Date(),
      },
    });

    await this.auditService.record({
      action: AuditAction.ACCESS_REQUEST_UPDATED,
      actorId: input.reviewerId,
      targetType: AuditTargetType.ACCESS_REQUEST,
      targetId: updated.id,
      metadata: { appId: updated.appId, email: updated.email, status: updated.status },
    });

    if (input.status === AccessRequestStatus.APPROVED) {
      const portalOrigin = process.env.PORTAL_ORIGIN || "https://portal-yuvadevlab.vercel.app";
      void this.notifications.sendEmail({
        to: updated.email,
        subject: `Your access request for ${updated.appId} is approved`,
        text: `Hi ${updated.name},\n\nYour access request for ${updated.appId} has been approved! Sign in via DevLab Portal: ${portalOrigin}/login\n\n— Yuva DevLab`,
        html: `<p>Hi ${escapeHtml(updated.name)},</p><p>Your access request for <strong>${escapeHtml(updated.appId)}</strong> has been approved!</p><p><a href="${escapeHtml(portalOrigin)}/login">Sign in via DevLab Portal</a></p><p>— Yuva DevLab</p>`,
      });
    }

    return updated;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

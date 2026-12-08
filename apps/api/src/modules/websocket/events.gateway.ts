/**
 * @file apps/api/src/modules/websocket/events.gateway.ts
 * @description WebSocket gateway broadcasting real-time application health pings and kill-switch state events.
 * @module @devlab/portal-api/websocket
 */

import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { RedisService } from "../redis/redis.service";
import { Logger } from "@yuva-devlab/logger";

@Injectable()
@WebSocketGateway({
  cors: {
    origin: (origin, callback) => {
      const allowed = (process.env.CORS_ALLOWED_ORIGINS || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (
        !origin ||
        allowed.includes(origin) ||
        /^https:\/\/[a-z0-9-]+-yuvadevlab\.vercel\.app$/.test(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        callback(null, true);
        return;
      }
      callback(new Error("WebSocket origin denied"), false);
    },
  },
  path: "/events",
})
export class EventsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, OnModuleInit
{
  private readonly logger = new Logger("EventsGateway");

  @WebSocketServer()
  server!: Server;

  constructor(private readonly redis: RedisService) {}

  afterInit() {
    this.logger.info("Socket.IO Events Gateway initialized at /events");
  }

  handleConnection(client: Socket) {
    this.logger.info(`WebSocket client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.info(`WebSocket client disconnected: ${client.id}`);
  }

  /**
   * Subscribes to Redis Pub/Sub topic to relay distributed state updates to connected browsers.
   */
  async onModuleInit(): Promise<void> {
    if (!this.redis.isAvailable()) {
      this.logger.warn(
        "Redis unavailable at bootstrap — skipping 'app.state.changed' pub/sub subscription. Gateway running in local mode.",
      );
      return;
    }
    const subscriber = this.redis.getSubscriber();
    const channelName = this.redis.prefixChannel("app.state.changed");
    await subscriber.subscribe(channelName, (err) => {
      if (err) {
        this.logger.error(`Failed to subscribe to '${channelName}' Redis channel`, err);
      } else {
        this.logger.info(`Subscribed to Redis channel: '${channelName}'`);
      }
    });

    subscriber.on("message", (channel, message) => {
      if (channel === channelName) {
        try {
          const payload = JSON.parse(message);
          this.server?.emit("app.state.changed", payload);
          this.logger.info(
            `Broadcasted app.state.changed event for '${payload.appId}' to Web clients`,
          );
        } catch (err) {
          this.logger.error("Failed to parse app.state.changed message", err);
        }
      }
    });
  }

  /**
   * Directly broadcasts state changed event over WebSocket channel.
   */
  broadcastAppStateChanged(payload: Record<string, unknown>) {
    if (this.server) {
      this.server.emit("app.state.changed", payload);
    }
  }
}

/**
 * @file apps/api/src/modules/supervisor/supervisor.gateway.ts
 * @description WebSocket gateway broadcasting live process state changes and log streaming.
 * @module @devlab/portal-api/supervisor
 */

import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { SupervisorService } from "./supervisor.service";
import type { ProcessStatus, ProcessLogEntry } from "@yuva-devlab/supervisor";
import { Logger } from "@yuva-devlab/logger";
import { LOCALHOST_ORIGIN_REGEX } from "../../common/constants/defaults";
import { SocketPath, SupervisorSocketEvent } from "../../common/constants/enums";

@Injectable()
@WebSocketGateway({
  cors: {
    origin: (origin, callback) => {
      if (!origin || LOCALHOST_ORIGIN_REGEX.test(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Supervisor WebSocket origin denied"), false);
    },
  },
  path: SocketPath.SUPERVISOR_EVENTS,
})
export class SupervisorGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, OnModuleInit
{
  private readonly logger = new Logger("SupervisorGateway");

  @WebSocketServer()
  server!: Server;

  constructor(private readonly supervisorService: SupervisorService) {}

  afterInit() {
    this.logger.info(`Supervisor WebSocket Gateway initialized at ${SocketPath.SUPERVISOR_EVENTS}`);
  }

  handleConnection(client: Socket) {
    this.logger.debug(`Supervisor WS client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Supervisor WS client disconnected: ${client.id}`);
  }

  /**
   * Attaches listeners to supervisor events and relays to Socket.IO clients.
   */
  onModuleInit(): void {
    this.supervisorService.onStateChange((status: ProcessStatus) => {
      if (this.server) {
        this.server.emit(SupervisorSocketEvent.SUPERVISOR_STATE, status);
        this.server
          .to(`${SupervisorSocketEvent.PROCESS_ROOM_PREFIX}${status.appId}`)
          .emit(SupervisorSocketEvent.PROCESS_STATE, status);
      }
    });

    this.supervisorService.onLog((entry: ProcessLogEntry) => {
      if (this.server) {
        this.server
          .to(`${SupervisorSocketEvent.PROCESS_ROOM_PREFIX}${entry.appId}`)
          .emit(SupervisorSocketEvent.PROCESS_LOG, entry);
        this.server.emit(SupervisorSocketEvent.SUPERVISOR_LOG, entry);
      }
    });
  }

  /**
   * Allows clients to subscribe to specific process log streams.
   */
  @SubscribeMessage(SupervisorSocketEvent.SUBSCRIBE_LOGS)
  handleSubscribeLogs(@ConnectedSocket() client: Socket, @MessageBody() data: { appId: string }) {
    if (data?.appId) {
      const room = `${SupervisorSocketEvent.PROCESS_ROOM_PREFIX}${data.appId}`;
      client.join(room);
      this.logger.debug(`Client ${client.id} joined room ${room}`);
      return { status: "subscribed", appId: data.appId };
    }
    return { status: "error", message: "Missing appId" };
  }

  /**
   * Allows clients to unsubscribe from specific process log streams.
   */
  @SubscribeMessage(SupervisorSocketEvent.UNSUBSCRIBE_LOGS)
  handleUnsubscribeLogs(@ConnectedSocket() client: Socket, @MessageBody() data: { appId: string }) {
    if (data?.appId) {
      const room = `${SupervisorSocketEvent.PROCESS_ROOM_PREFIX}${data.appId}`;
      client.leave(room);
      this.logger.debug(`Client ${client.id} left room ${room}`);
      return { status: "unsubscribed", appId: data.appId };
    }
    return { status: "error", message: "Missing appId" };
  }
}

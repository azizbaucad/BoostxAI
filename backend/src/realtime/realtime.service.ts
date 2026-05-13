import { Injectable, Logger } from '@nestjs/common';
import { Server } from 'socket.io';

export interface RealtimeEvent {
  type: string;
  payload: Record<string, unknown>;
  organizationId: string;
  timestamp: string;
}

@Injectable()
export class RealtimeService {
  private readonly logger = new Logger(RealtimeService.name);
  private server: Server;

  setServer(server: Server): void {
    this.server = server;
  }

  emit(organizationId: string, event: string, payload: Record<string, unknown>): void {
    if (!this.server) {
      this.logger.warn('WebSocket server not initialized yet');
      return;
    }

    const room = `org:${organizationId}`;
    this.server.to(room).emit(event, {
      ...payload,
      timestamp: new Date().toISOString(),
    });
  }

  emitContentUpdated(organizationId: string, contentId: string, status: string, extra?: Record<string, unknown>): void {
    this.emit(organizationId, 'content:updated', { contentId, status, ...extra });
  }

  emitContentPublished(organizationId: string, contentId: string, xPostUrl: string): void {
    this.emit(organizationId, 'content:published', { contentId, xPostUrl });
  }

  emitWorkflowTransition(organizationId: string, contentId: string, from: string, to: string, reviewerId?: string): void {
    this.emit(organizationId, 'workflow:transition', { contentId, from, to, reviewerId });
  }

  emitCreditAlert(organizationId: string, balance: number): void {
    this.emit(organizationId, 'credits:low', { balance });
  }
}

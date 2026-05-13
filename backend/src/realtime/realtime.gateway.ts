import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RealtimeService } from './realtime.service';

interface JwtPayload {
  sub: string;
  organizationId: string;
  email: string;
}

@WebSocketGateway({
  cors: {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow requests with no origin (server-to-server) and configured origins
      callback(null, true);
    },
    credentials: true,
  },
  namespace: '/realtime',
  transports: ['websocket', 'polling'],
})
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(RealtimeGateway.name);
  private readonly allowedOrigins: Set<string>;

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly realtimeService: RealtimeService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {
    const wsCorsOrigin = this.config.get<string>('WS_CORS_ORIGIN', 'http://localhost:3000');
    const frontendUrl = this.config.get<string>('FRONTEND_URL', 'http://localhost:3000');
    this.allowedOrigins = new Set([wsCorsOrigin, frontendUrl].filter(Boolean));
  }

  afterInit(server: Server): void {
    this.realtimeService.setServer(server);
    this.logger.log('WebSocket gateway initialized');
  }

  async handleConnection(client: Socket): Promise<void> {
    const origin = client.handshake.headers.origin;
    if (
      process.env.NODE_ENV === 'production' &&
      origin &&
      !this.allowedOrigins.has(origin)
    ) {
      this.logger.warn(`WS rejected unauthorized origin: ${origin}`);
      client.disconnect(true);
      return;
    }

    try {
      const token =
        client.handshake.auth?.token ||
        (client.handshake.headers?.authorization as string)?.replace('Bearer ', '');

      if (!token) {
        client.disconnect(true);
        return;
      }

      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: this.config.getOrThrow('JWT_SECRET'),
      });

      client.data.userId = payload.sub;
      client.data.organizationId = payload.organizationId;

      await client.join(`org:${payload.organizationId}`);
      await client.join(`user:${payload.sub}`);

      this.logger.debug(`WS connected: user=${payload.sub} org=${payload.organizationId}`);
    } catch (err) {
      this.logger.warn(`WS auth failed: ${(err as Error).message}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    this.logger.debug(`WS disconnected: ${client.id}`);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket): void {
    client.emit('pong', { timestamp: new Date().toISOString() });
  }
}

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export interface RealtimeEvent<T = Record<string, unknown>> {
  type: string;
  payload: T;
  timestamp: string;
}

type EventHandler = (data: Record<string, unknown>) => void;

export function useRealtime(token: string | null | undefined) {
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef<Map<string, Set<EventHandler>>>(new Map());

  useEffect(() => {
    if (!token) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

    const socket = io(`${wsUrl}/realtime`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.debug('[Realtime] Connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.debug('[Realtime] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[Realtime] Connection error:', err.message);
    });

    // Forward all server events to registered handlers
    const forwardEvent = (event: string) => (data: Record<string, unknown>) => {
      const handlers = handlersRef.current.get(event);
      handlers?.forEach((h) => h(data));
    };

    const events = [
      'content:updated',
      'content:published',
      'workflow:transition',
      'credits:low',
      'pong',
    ];

    events.forEach((event) => socket.on(event, forwardEvent(event)));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const on = useCallback((event: string, handler: EventHandler) => {
    if (!handlersRef.current.has(event)) {
      handlersRef.current.set(event, new Set());
    }
    handlersRef.current.get(event)!.add(handler);

    return () => {
      handlersRef.current.get(event)?.delete(handler);
    };
  }, []);

  const ping = useCallback(() => {
    socketRef.current?.emit('ping');
  }, []);

  return { on, ping, socket: socketRef };
}

import type { Application, Request } from 'express';
import type WebSocket from 'ws';

export type WsApp = Application & {
  ws: (path: string, handler: (ws: WebSocket, req: Request) => void) => void;
};
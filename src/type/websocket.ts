import { Application, Request } from 'express';
import WebSocket from 'ws';

export type WsApp = Application & {
  ws: (path: string, handler: (ws: WebSocket, req: Request) => void) => void;
};
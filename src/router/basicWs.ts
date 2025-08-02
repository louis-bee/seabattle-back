import type { WsApp } from "../type/websocket";

export default function BasicWs(app: WsApp) {
  app.ws('/basic', function (ws, req) {
    console.log('connect success');

    ws.send('connect to express server with WebSocket success');

    ws.on('message', function (msg) {
      console.log(`receive message ${msg}`);
      ws.send('default response');
    });

    const timer = setInterval(() => {
      ws.send(`interval message ${new Date()}`);
    }, 2000);

    ws.on('close', function () {
      console.log('close connection');
      clearInterval(timer);
    });
  });
}

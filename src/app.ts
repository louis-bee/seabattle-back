import express, { Request, Response } from 'express';
import expressWs from 'express-ws';
import cors from 'cors';

const app = express();
app.use(cors());

// ✅ 获取包装后的 app（包含 ws 方法）
const wsApp = expressWs(app).app;

wsApp.get('/', function (req: Request, res: Response) {
  res.send('Hello World!');
});

// ✅ 使用 wsApp.ws 而不是 app.ws
wsApp.ws('/basic', function (ws, req) {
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

const port = 3000;
wsApp.listen(port, () => {
  console.log(`express server listen at http://localhost:${port}`);
});
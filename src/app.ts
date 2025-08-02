import express from 'express';
import expressWs from 'express-ws';
import cors from 'cors';
import bodyParser from 'body-parser'

import testRouter from './router/test'
import basicWsRouter from './router/basicWs';
import gameWsRouter from './router/gameWs';

const app = express();
app.use(cors());
app.use(bodyParser.json());

const wsApp = expressWs(app).app;

wsApp.use('/test', testRouter)

basicWsRouter(wsApp);

gameWsRouter(wsApp)


const port = 3000;
wsApp.listen(port, () => {
  console.log(`express server listen at http://localhost:${port}`);
});
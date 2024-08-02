import express from 'express';
import expressWs from 'express-ws';

const app = express();
const { app: wsInstance } = expressWs(app); // 获取 express-ws 实例

app.get('/',  (req, res, next) => {
    res.send('Hello World!')
})

app.ws('/ws', ws => {
    ws.on('message', data => {
        // 未做业务处理，收到消息后直接广播
        wsInstance?.getWss().clients.forEach(server => {

            if (server !== ws) {
                server.send(data);
            }
        });
    });
});

app.listen(3000)
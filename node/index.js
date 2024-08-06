import express from 'express';
import expressWebSocket from 'express-ws';

const app = express();
const wsInstance = expressWebSocket(app); // 获取 express-ws 实例
const aws = wsInstance.getWss()

app.ws('/ws', ws => {
    ws.onmessage = data => {
        console.log('消息：', data.data)

        aws.clients.forEach((client) =>  {
            client.send(data.data);
        });
    }
});

app.listen(3000)
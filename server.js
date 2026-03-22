const WebSocket = require('ws');

const port = process.env.PORT || 8088;
const wss = new WebSocket.Server({ port });

console.log(`🚀 WebSocket server started on port ${port}`);

let onlineCount = 0;

function broadcast(message) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
}

wss.on('connection', (ws) => {
    onlineCount++;
    console.log(`✅ Client connected | Online: ${onlineCount}`);
    broadcast({ type: 'online', count: onlineCount });

    ws.on('message', (raw) => {
        try {
            const msg = JSON.parse(raw);

            if (msg.type === 'pause') {
                broadcast({
                    type: 'pause-start',
                    duration: msg.duration || 60,
                    time: new Date().toLocaleString()
                });
            } else {
                broadcast({
                    ...msg,
                    online: onlineCount,
                    time: new Date().toLocaleString()
                });
            }
        } catch (e) {
            console.error('Invalid message:', e);
        }
    });

    ws.on('close', () => {
        onlineCount = Math.max(0, onlineCount - 1);
        console.log(`❌ Client disconnected | Online: ${onlineCount}`);
        broadcast({ type: 'online', count: onlineCount });
    });
});
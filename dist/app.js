import { WebSocketServer } from 'ws';
import { randomUUID } from 'node:crypto';
const server = new WebSocketServer({ port: 80 });
const users = new Map();
const disconnectUser = (id) => {
    if (users.has(id)) {
        users.delete(id);
        console.log(`User ${id} disconnected`);
    }
};
server.on('connection', (socket) => {
    const userId = randomUUID();
    users.set(userId, socket);
    socket.on('message', (raw) => {
        const message = JSON.parse(raw.toString());
        const user = users.get(message.to);
        if (user) {
            user.send(JSON.stringify({ from: userId, data: message.data }));
            console.log(`User ${userId} send ${message.to}`);
        }
    });
    socket.on('error', (error) => {
        disconnectUser(userId);
    });
    socket.on('close', () => {
        disconnectUser(userId);
    });
    socket.send(JSON.stringify({ id: userId }));
    console.log(`User ${userId} connected`);
});

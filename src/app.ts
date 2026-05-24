import { WebSocketServer, WebSocket } from 'ws'
import { randomUUID } from 'node:crypto'

const server = new WebSocketServer({ port: 80 })

const users = new Map<string, WebSocket>()

interface Message {
    to: string
    data: string
}

server.on('connection', (socket) => {
    const userId = randomUUID()
    users.set(userId, socket)

    socket.on('message', (raw) => {
        const message: Message = JSON.parse(raw.toString())
        const user = users.get(message.to)
        if (user) {
            user.send(JSON.stringify({ from: userId, data: message.data }))
            console.log(`User ${userId} send ${message.to}`)
        }
    })

    socket.on('close', () => {
        users.delete(userId)
        console.log(`User ${userId} disconnected`)
    })

    socket.send(JSON.stringify({ id: userId }))
    console.log(`User ${userId} connected`)
})

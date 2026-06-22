import { WebSocketServer, WebSocket } from 'ws'
import { randomBytes } from 'node:crypto'

const server = new WebSocketServer({ port: 8080 })

const users = new Map<string, WebSocket>()

const disconnectUser = (id: string) => {
    if (users.has(id)) {
        users.delete(id)
        console.log(`User ${id} disconnected`)
    }
}

const generateId = (length: number = 8): string => {
    const bytes = Math.ceil(length * 3 / 4)
    return randomBytes(bytes).toString('base64url').substring(0, length)
}

const ID_LENGTH = 8
const OP_INIT = 99

server.on('connection', (socket) => {
    const userId = generateId()
    users.set(userId, socket)

    socket.on('message', (data: Buffer) => {
        if (data.length > ID_LENGTH) {
            const targetId = data.subarray(0, ID_LENGTH).toString('utf-8')
            const payload = data.subarray(ID_LENGTH)
            const targetSocket = users.get(targetId)

            if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
                const msg = Buffer.alloc(ID_LENGTH + payload.length)
                msg.write(userId, 0, 'utf-8')
                payload.copy(msg, ID_LENGTH)

                targetSocket.send(msg)
            }
        }
    })

    socket.on('error', () => disconnectUser(userId))
    socket.on('close', () => disconnectUser(userId))

    const initMsg = Buffer.alloc(ID_LENGTH + 1)
    initMsg.write(userId, 0, 'utf-8')
    initMsg[ID_LENGTH] = OP_INIT
    socket.send(initMsg)

    console.log(`User ${userId} connected`)
})

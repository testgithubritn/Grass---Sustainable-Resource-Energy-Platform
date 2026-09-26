import { createServer } from 'http'
import { Server } from 'socket.io'

const httpServer = createServer()
const io = new Server(httpServer, {
  path: '/',
  cors: { origin: "*", methods: ["GET", "POST"] },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// Track connected users: socketId -> email
const connectedUsers = new Map<string, string>()

io.on('connection', (socket) => {
  console.log(`Connected: ${socket.id}`)

  socket.on('join', (data: { email: string }) => {
    connectedUsers.set(socket.id, data.email)
    console.log(`User ${data.email} joined (${socket.id})`)
    
    // Broadcast online count
    io.emit('online-count', connectedUsers.size)
  })

  socket.on('send-notification', (data: { toEmail: string, fromName: string, listingTitle: string, text: string }) => {
    // Find all sockets for the recipient email
    for (const [socketId, email] of connectedUsers.entries()) {
      if (email === data.toEmail) {
        io.to(socketId).emit('new-message', data)
      }
    }
  })

  socket.on('disconnect', () => {
    const email = connectedUsers.get(socket.id)
    if (email) {
      connectedUsers.delete(socket.id)
      console.log(`User ${email} disconnected`)
      // Broadcast updated online count
      io.emit('online-count', connectedUsers.size)
    }
  })
})

const PORT = 3003
httpServer.listen(PORT, () => {
  console.log(`Notification service running on port ${PORT}`)
})

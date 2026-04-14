import express from 'express'
import cors from 'cors'
import http from 'http'
import { Server } from 'socket.io'
import { YSocketIO } from 'y-socket.io/dist/server'
import { json } from 'stream/consumers'


const app = express()
const PORT = 5000

app.use(express.static('public'))

app.use(cors())
const server = http.createServer(app)



const io= new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})


const ySocketIO = new YSocketIO(io)
ySocketIO.initialize()



 

app.get('/api', (req, res) => {
  res.json({ message: 'Hello from the backend!' })
})  

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
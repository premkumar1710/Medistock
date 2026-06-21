const { Server } = require('socket.io');

let io;

const init = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: '*', // For development, allow any origin. In production, restrict to frontend URL
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`Socket client disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

const broadcastAlert = (alert) => {
  if (io) {
    io.emit('new-alert', alert);
  }
};

module.exports = {
  init,
  getIO,
  broadcastAlert
};

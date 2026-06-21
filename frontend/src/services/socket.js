import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:5000';
let socket;

export const socketService = {
  connect: (onAlertReceived) => {
    if (socket) return socket;

    socket = io(BACKEND_URL);

    socket.on('connect', () => {
      console.log('Connected to WebSocket server:', socket.id);
    });

    socket.on('new-alert', (alert) => {
      console.log('Real-time alert received:', alert);
      if (onAlertReceived) {
        onAlertReceived(alert);
      }
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });

    return socket;
  },

  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
      console.log('Disconnected and cleared WebSocket instance');
    }
  }
};

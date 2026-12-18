import { Server } from 'socket.io';
import { config } from '../config/index.js';
import { getRideAvailability } from '../services/seat.service.js';
import { releaseBySocket } from '../lib/seatLock.js';

let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: config.clientUrl,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('ride:join', async (rideId) => {
      if (!rideId) return;
      socket.join(`ride:${rideId}`);
      const availability = await getRideAvailability(rideId);
      if (availability) socket.emit('seats:update', availability);
    });

    socket.on('ride:leave', (rideId) => {
      if (rideId) socket.leave(`ride:${rideId}`);
    });

    socket.on('disconnect', () => {
      const affected = releaseBySocket(socket.id);
      affected.forEach(({ rideId }) => broadcastSeatUpdate(rideId));
    });
  });

  console.info('[socket.io] ready');
  return io;
}

export async function broadcastSeatUpdate(rideId) {
  if (!io) return;
  const availability = await getRideAvailability(rideId);
  if (availability) io.to(`ride:${rideId}`).emit('seats:update', availability);
}

export function getIo() {
  return io;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || window.location.origin, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
    });
    socketRef.current = socket;
    return () => socket.disconnect();
  }, []);

  const subscribeRide = useCallback((rideId, callback) => {
    const socket = socketRef.current;
    if (!socket || !rideId) return () => {};
    const join = () => socket.emit('ride:join', rideId);
    if (socket.connected) join();
    else socket.once('connect', join);
    socket.on('seats:update', callback);
    return () => {
      socket.off('seats:update', callback);
      socket.emit('ride:leave', rideId);
    };
  }, []);

  const value = useMemo(() => ({ socketRef, subscribeRide }), [subscribeRide]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used inside SocketProvider');
  return context;
}

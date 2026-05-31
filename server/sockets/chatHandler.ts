import { Server, Socket } from 'socket.io';

export const handleChatEvents = (io: Server, socket: Socket) => {
  // User starts typing
  socket.on('chat:typing', (data: { roomId: string, userId: string }) => {
    socket.to(data.roomId).emit('chat:typing', { userId: data.userId });
  });

  // User stops typing
  socket.on('chat:stop_typing', (data: { roomId: string, userId: string }) => {
    socket.to(data.roomId).emit('chat:stop_typing', { userId: data.userId });
  });

  // New message sent
  socket.on('chat:message', (data: { roomId: string, message: any }) => {
    // Broadcast to everyone else in the room
    socket.to(data.roomId).emit('chat:message', data.message);
  });

  // Message read receipt
  socket.on('chat:read', (data: { roomId: string, messageId: string, userId: string }) => {
    socket.to(data.roomId).emit('chat:read', data);
  });
};

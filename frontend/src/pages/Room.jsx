import React from 'react';
import { RoomProvider } from '../context/RoomContext.jsx';
import RoomView from '../components/Room/RoomView.jsx';

/**
 * Thin wrapper so the Socket.IO connection (owned by RoomProvider) only
 * lives for as long as someone is actually inside a room.
 */
const Room = () => (
  <RoomProvider>
    <RoomView />
  </RoomProvider>
);

export default Room;

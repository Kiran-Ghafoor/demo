import { setOnlineUsers } from "@/slices/chatStore";
import { store } from "@/store";
import { io, Socket } from "socket.io-client";

const BASE_URL = import.meta.env.VITE_API_URL;

export const socket: Socket = io(BASE_URL, {
  autoConnect: false,
});

socket.on("online-users", (users) => {
  store.dispatch(setOnlineUsers(users));
});

export const connectSocket = (userId: string) => {
  socket.io.opts.query = { userId };
  if (!socket.connected) {
    socket.connect();
  }
};

export const disconnectSocket = () => {
  socket.disconnect();
};
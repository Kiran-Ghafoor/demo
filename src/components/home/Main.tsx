import { useDispatch, useSelector } from "react-redux";
import Header from "./Header";
import MessageContainer from "./MessageContainer";
import MessageInput from "./MessageInput";
import type { AppDispatch, RootState } from "@/store";
import NoChatSelected from "./NoChatSelected";
import QuickUserRow from "./QuickUserRow";
import { useEffect, useState } from "react";
import { socket } from "@/lib/socket";
import { addNewChat, chatUpdate, markChatAsRead, updateChatLastMessage } from "@/slices/chatStore";
import UserProfile from "./UserProfile";

const Main = () => {
  const { selectedChat } = useSelector((state: RootState) => state.chat);
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const [profileChatId, setProfileChatId] = useState<string | null>(null);
  const [prevChatId, setPrevChatId] = useState<string | null>(null);

  const chatId = selectedChat?._id ?? null;

  if (prevChatId !== chatId) {
    setPrevChatId(chatId);
    setProfileChatId(null);
  }

  const profileOpen = chatId !== null && profileChatId === chatId;

  const handleSetProfileOpen = (open: boolean) => {
    setProfileChatId(open ? chatId : null);
  };

  const otherUser = selectedChat
    ? selectedChat.firstUserId._id === user!._id
      ? selectedChat.secondUserId
      : selectedChat.firstUserId
    : null;

  useEffect(() => {
    if (!socket) return;

    const handleChatUpdate = (data: any) => {
      // if the chat update is for a different chat than the currently selected one, update the chat in the store
      if (!selectedChat || selectedChat._id !== data.chatId) {
        dispatch(chatUpdate(data));
      }

      // if the chat update is for the currently selected chat, mark it as read
      if (selectedChat && selectedChat._id === data.chatId) {
        dispatch(markChatAsRead({ chatId: data.chatId, userId: user!._id }));
      }
      dispatch(updateChatLastMessage({ chatId: data.chatId, lastMessageId: data.lastMessageId }));
    };

    socket.on("chatUpdate", handleChatUpdate);

    return () => {
      if (!socket) return;
      socket!.off("chatUpdate", handleChatUpdate);
    };
  }, [dispatch, selectedChat]);

  useEffect(() => {
    if (!socket) return;

    const handleChatUpdate = (data: any) => {
      dispatch(addNewChat(data));
    };

    socket.on("new-chat", handleChatUpdate);

    return () => {
      if (!socket) return;
      socket!.off("new-chat", handleChatUpdate);
    };
  }, [user?._id, dispatch]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <Header setProfileOpen={handleSetProfileOpen} />
      {
        selectedChat && (
          <>
            {
              profileOpen && otherUser ? (
                <UserProfile userId={otherUser._id} setProfileOpen={handleSetProfileOpen} profilePic={otherUser.profilePic} username={otherUser.username} email={otherUser.email} />
              ) : (
                <>
                  <div className="min-h-0 flex-1 bg-chat-surface">
                    <MessageContainer />
                  </div>
                  <MessageInput />
                </>
              )
            }
          </>
        )
      }
      {
        !selectedChat && (
          <>
            <QuickUserRow />
            <NoChatSelected />
          </>
        )
      }
    </div>
  );
};

export default Main;
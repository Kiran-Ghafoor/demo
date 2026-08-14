import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";
import { markChatAsRead, setSelectedChat, type Chat } from "@/slices/chatStore";
import { clearMessages, getMessages } from "@/slices/messageSlice";
import UserAvatar from "./UserAvatar";

const QuickUserRow = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { chats, selectedChat, onlineChats } = useSelector(
    (state: RootState) => state.chat
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const recentChats = useMemo(() => {
    if (!user) return [];

    return [...chats]
      .map((chat) => {
        const otherUser =
          chat.firstUserId._id === user._id
            ? chat.secondUserId
            : chat.firstUserId;

        const lastMessageTime = chat.lastMessageId?.createdAt
          ? new Date(chat.lastMessageId.createdAt).getTime()
          : 0;
        const chatCreatedTime = chat.createdAt
          ? new Date(chat.createdAt).getTime()
          : 0;

        return { chat, otherUser, time: lastMessageTime || chatCreatedTime };
      })
      .sort((a, b) => b.time - a.time);
  }, [chats, user]);

  if (recentChats.length === 0) return null;

  const openChat = (chat: Chat) => {
    if (!user || chat._id === selectedChat?._id) return;
    dispatch(clearMessages());
    dispatch(setSelectedChat(chat));
    dispatch(getMessages(chat._id!));
    dispatch(markChatAsRead({ chatId: chat._id!, userId: user._id }));
  };

  return (
    <div className="relative w-full shrink-0 border-b border-border bg-card">
      <div className="px-4 pt-3 pb-1 sm:px-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Quick users
        </p>
      </div>

      <div className="no-scrollbar flex items-stretch gap-1 overflow-x-auto px-3 pb-3 sm:px-6">
        {recentChats.map(({ chat, otherUser }) => (
          <button
            key={chat._id}
            type="button"
            onClick={() => openChat(chat)}
            title={otherUser.username}
            className="group flex shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl px-2 py-1 outline-none transition-colors duration-150 hover:bg-signal-soft/70 active:bg-signal-soft focus-visible:ring-2 focus-visible:ring-signal/30"
          >
            <span className="relative shrink-0">
              <UserAvatar
                profilePic={otherUser.profilePic}
                name={otherUser.username}
                className="h-12 w-12 rounded-full ring-1 ring-border"
              />
              {(onlineChats as string[]).includes(otherUser._id) && (
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-card" />
              )}
            </span>

            <span className="max-w-16 truncate text-xs text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
              {otherUser.username}
            </span>
          </button>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-card to-transparent" />
    </div>
  );
};

export default QuickUserRow;

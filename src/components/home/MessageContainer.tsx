import { Fragment, useEffect, useRef, useState } from "react";
import NoChatSelected from "./NoChatSelected";
import UserAvatar from "./UserAvatar";
import type { AppDispatch, RootState } from "@/store";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewMessage,
  deleteMessage,
  deleteMessageWithIdIfExists,
  removeMessagesByIds,
  setAllChatMessagesAsRead,
  type Message,
} from "@/slices/messageSlice";
import { socket } from "@/lib/socket";
import { EllipsisVertical, Loader2, MessageSquare, Square, SquareCheckBig, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { updateChatLastMessage } from "@/slices/chatStore";

const dayLabel = (iso?: string) => {
  if (!iso) return "";
  const date = new Date(iso);
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round(
    (startOfDay(new Date()) - startOfDay(date)) / 86400000
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const MessageContainer = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { messages, getMessagesLoader, sendMessageLoader, deleteMessageLoader } = useSelector(
    (state: RootState) => state.message
  );
  const { chats } = useSelector(
    (state: RootState) => state.chat
  );
  const { user } = useSelector((state: RootState) => state.auth);
  const { selectedChat } = useSelector((state: RootState) => state.chat);
  const dispatch = useDispatch<AppDispatch>();

  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const exitSelection = () => {
    setSelectedIds([]);
    setSelectionMode(false);
  };

  const toggleSelect = (messageId?: string) => {
    if (!messageId) return;
    setSelectedIds((prev) =>
      prev.includes(messageId)
        ? prev.filter((id) => id !== messageId)
        : [...prev, messageId]
    );
  };

  const selectAll = () => {
    setSelectedIds(messages.map((message) => message._id!).filter(Boolean));
  };

  const deleteFromMe = (ids: string[]) => {
    const cleanIds = ids.filter(Boolean);
    if (cleanIds.length === 0) return;
    dispatch(removeMessagesByIds(cleanIds));
    exitSelection();
  };

  const clearAllChat = () => {
    const allIds = messages.map((message) => message._id!).filter(Boolean);
    if (allIds.length === 0) return;
    dispatch(removeMessagesByIds(allIds));
    exitSelection();
  };

  useEffect(() => {
    exitSelection();
  }, [selectedChat?._id]);

  useEffect(() => {
    if (!socket) return;

    const handleChatUpdate = (data: any) => {
      dispatch(setAllChatMessagesAsRead({ chatId: data.chatId }));
    };

    socket.on("messagesRead", handleChatUpdate);

    return () => {
      socket?.off("messagesRead", handleChatUpdate);
    };
  }, [dispatch, selectedChat]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      if (selectedChat?._id === message.chatId) {
        dispatch(addNewMessage(message));
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket?.off("newMessage", handleNewMessage);
    };
  }, [selectedChat, dispatch]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (data: any) => {
      dispatch(deleteMessageWithIdIfExists(data.messageId));
    };
    socket.on("delete-message", handleNewMessage);

    return () => {
      socket?.off("delete-message", handleNewMessage);
    };
  }, [selectedChat, dispatch]);

  const deleteMessageWithId = (messageId: string) => {
    dispatch(deleteMessage(messageId)).then(() => {
      // check if last message deleted then update last message in chat
      const chat = chats.find((chat) => chat._id === selectedChat?._id);
      if (chat && chat?.lastMessageId?._id === messageId) {
        const secondlastMessage = messages[messages.length - 2];
        dispatch(updateChatLastMessage({ chatId: chat._id, lastMessageId: secondlastMessage }));
      }
    });
  }

  return (
    <div className="flex h-full w-full flex-col">
      {selectedChat && selectionMode && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 py-2 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exitSelection}
              aria-label="Cancel selection"
              className="cursor-pointer rounded-full p-1.5 text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X size={18} />
            </button>

            <span className="text-sm font-medium text-foreground">
              {selectedIds.length} of {messages.length} selected
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={selectAll}
              disabled={selectedIds.length === messages.length}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-signal transition-colors duration-150 hover:bg-signal/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
            >
              Select all
            </button>

            <button
              type="button"
              onClick={() => deleteFromMe(selectedIds)}
              disabled={selectedIds.length === 0}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-destructive transition-colors duration-150 hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
            >
              Delete from me
            </button>

            <button
              type="button"
              onClick={clearAllChat}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium text-destructive transition-colors duration-150 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
            >
              Clear all chat
            </button>
          </div>
        </div>
      )}

      {selectedChat ? (
        <div
          ref={scrollRef}
          className="custom-scrollbar flex flex-1 flex-col overflow-y-auto bg-chat-surface p-4 pb-6 space-y-2 sm:px-6"
        >
          {!getMessagesLoader && messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
              <MessageSquare className="h-7 w-7 text-signal/70" strokeWidth={1.75} />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Nothing here yet</p>
                <p className="text-sm text-muted-foreground">
                  Send the first message to start the conversation.
                </p>
              </div>
            </div>
          )}

          {getMessagesLoader && (
            <div className="flex h-full w-full items-center justify-center">
              <Loader2 className="animate-spin text-signal size-7" />
            </div>
          )}

          {messages.length > 0 && (
            <ul className="flex flex-col space-y-2">
              {messages.map((message, index) => {
                const isSender = message.senderId._id === user?._id;
                const isSelected = selectedIds.includes(message._id!);
                const isUnread = !isSender && !message.isRead;
                const showDayDivider =
                  index === 0 ||
                  dayLabel(message.createdAt) !==
                    dayLabel(messages[index - 1].createdAt);

                return (
                  <Fragment key={message._id}>
                {showDayDivider && (
                  <li
                    className="flex items-center justify-center pt-2 select-none"
                    aria-hidden="true"
                  >
                    <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-medium text-muted-foreground">
                      {dayLabel(message.createdAt)}
                    </span>
                  </li>
                )}
                  <li
                    className={`message-in group flex items-end gap-2 sm:gap-3 ${isSender ? "justify-end" : "justify-start"
                      }`}
                  >
                {selectionMode && (
                  <button
                    type="button"
                    onClick={() => toggleSelect(message._id)}
                    aria-label={isSelected ? "Deselect message" : "Select message"}
                    className="shrink-0 cursor-pointer rounded-md p-0.5 text-muted-foreground transition-colors duration-150 hover:text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
                  >
                    {isSelected ? (
                      <SquareCheckBig size={20} className="text-signal" />
                    ) : (
                      <Square size={20} />
                    )}
                  </button>
                )}

                {!isSender && (
                  <UserAvatar
                    profilePic={message.senderId.profilePic}
                    name={message.senderId.username}
                    className="h-9 w-9 shrink-0 rounded-full border border-border select-none sm:h-10 sm:w-10"
                  />
                )}

                {isSender && !selectionMode && (
                  <DropdownMenu>
                    <DropdownMenuTrigger disabled={deleteMessageLoader} className={`mb-5 rounded-full p-1.5 text-muted-foreground transition duration-150 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer ${deleteMessageLoader ? "cursor-not-allowed opacity-50" : ""}`}>
                      <span className="sr-only">Message options</span>
                      <EllipsisVertical size={18} />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent className="w-56">
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          onClick={() => deleteFromMe([message._id!])}
                          className="cursor-pointer"
                        >
                          Delete from me
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => setSelectionMode(true)}
                          className="cursor-pointer"
                        >
                          Select
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() =>
                            deleteMessageWithId(message._id || "")
                          }
                          className="cursor-pointer"
                        >
                          Delete for everyone
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                <div
                  onClick={selectionMode ? () => toggleSelect(message._id) : undefined}
                  className={`${selectionMode ? "cursor-pointer" : ""} max-w-[75%] sm:max-w-[70%] md:max-w-md`}
                >
                  <div
                    className={`rounded-xl px-3.5 py-2.5 ${isSender
                      ? "bg-bubble-out text-bubble-out-foreground rounded-br-[4px]"
                      : `bg-bubble-in text-bubble-in-foreground border rounded-bl-[4px] ${isUnread ? "border-signal/50 bg-signal/[0.04]" : "border-border"}`
                      }`}
                  >
                    {message.image && (
                      <img
                        src={message.image}
                        alt="Shared"
                        className="mb-1.5 max-h-60 w-full rounded-md object-cover select-none"
                      />
                    )}

                    {message.text && (
                      <p className="text-sm sm:text-[15px] leading-relaxed break-words whitespace-pre-wrap">
                        {message.text}
                      </p>
                    )}
                  </div>

                  <div
                    className={`mt-1 flex items-center gap-2 select-none text-[11px] text-muted-foreground ${isSender
                      ? "justify-end text-right"
                      : "justify-start text-left"
                      }`}
                  >
                    {isUnread && (
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-signal"
                        aria-label="Unread message"
                        title="Unread"
                      />
                    )}

                    <span>
                      {message.createdAt
                        ? new Date(message.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                        : ""}
                    </span>

                    {isSender && (
                      <span>{message.isRead ? "Read" : "Sent"}</span>
                    )}
                  </div>
                </div>

                {isSender && (
                  <UserAvatar
                    profilePic={user?.profilePic}
                    name={user?.username || ""}
                    className="h-9 w-9 shrink-0 rounded-full border border-border select-none sm:h-10 sm:w-10"
                  />
                )}
              </li>
                  </Fragment>
                );
              })}

          {sendMessageLoader && (
            <div className="animate-in slide-in-from-bottom-2 fade-in duration-300 flex items-end gap-2 sm:gap-3 justify-end">
              <div className="max-w-[75%] sm:max-w-md">
                <div className="rounded-xl bg-bubble-out px-4 py-3 text-bubble-out-foreground rounded-br-[4px]">
                  <div className="flex items-center gap-1.5">
                    <span className="typing-dot size-1.5 rounded-full bg-bubble-out-foreground/70 [animation-delay:0ms]" />
                    <span className="typing-dot size-1.5 rounded-full bg-bubble-out-foreground/70 [animation-delay:150ms]" />
                    <span className="typing-dot size-1.5 rounded-full bg-bubble-out-foreground/70 [animation-delay:300ms]" />
                  </div>
                </div>

                <div className="mt-1 flex justify-end gap-2 select-none text-[11px] text-muted-foreground">
                  <span>
                    {new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </span>
                  <span>Sending...</span>
                </div>
              </div>

              <UserAvatar
                profilePic={user?.profilePic}
                name={user?.username || ""}
                className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-border select-none"
              />
            </div>
          )}
        </ul>
        )}
      </div>
      ) : (
        <NoChatSelected />
      )}
    </div>
  );
};

export default MessageContainer;
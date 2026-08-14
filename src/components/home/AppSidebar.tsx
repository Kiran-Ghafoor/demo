import { useEffect, useMemo, useRef, useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { Loader2, LogOut, Search, User } from "lucide-react";
import { logout } from "@/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/store";
import AddNewUser from "./AddNewUser";
import UserAvatar from "./UserAvatar";
import { clearAllChatSlice, markChatAsRead, setSelectedChat, type Chat } from "@/slices/chatStore";
import { disconnectSocket } from "@/lib/socket";
import { clearMessages, getMessages } from "@/slices/messageSlice";
import { useNavigate } from "react-router-dom";

const APP_NAME = "CHATTLINE";

const otherUserIn = (chat: Chat, currentUserId: string) =>
  chat.firstUserId._id === currentUserId
    ? chat.secondUserId
    : chat.firstUserId;

const chatActivityTime = (chat: Chat) => {
  if (chat.lastMessageId?.createdAt) {
    return new Date(chat.lastMessageId.createdAt).getTime();
  }
  if (chat.updatedAt) {
    return new Date(chat.updatedAt).getTime();
  }
  if (chat.createdAt) {
    return new Date(chat.createdAt).getTime();
  }
  return 0;
};

export function AppSidebar() {
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const [showMenu, setShowMenu] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { chats, selectedChat, onlineChats, getChatsLoader } = useSelector((state: RootState) => state.chat);
  const { user } = useSelector((state: RootState) => state.auth);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const handleClicksOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClicksOutside);

    return () => {
      document.removeEventListener("mousedown", handleClicksOutside);
    };
  }, []);

  const openChat = (chat: Chat) => {
    if (isMobile) setOpenMobile(false);
    if (chat._id === selectedChat?._id) return;
    dispatch(clearMessages());
    dispatch(setSelectedChat(chat));
    dispatch(getMessages(chat._id!));
    dispatch(markChatAsRead({ chatId: chat._id!, userId: user!._id }));
  };

  const sortedChats = useMemo(
    () => [...chats].sort((a, b) => chatActivityTime(b) - chatActivityTime(a)),
    [chats]
  );

  const recentContacts = useMemo(() => {
    const map = new Map<string, Chat>();

    for (const chat of sortedChats) {
      const contact = otherUserIn(chat, user!._id);
      if (!map.has(contact._id)) {
        map.set(contact._id, chat);
      }
    }

    return Array.from(map.values());
  }, [sortedChats, user]);

  const query = search.trim().toLowerCase();

  const filteredChats = sortedChats.filter((chat) =>
    otherUserIn(chat, user!._id).username.toLowerCase().includes(query)
  );

  return (
    <Sidebar className="h-screen">
      <SidebarHeader className="border-b border-rail-border px-4 pt-4 pb-3">
        <div className="flex items-start gap-3 px-1">
          <img src="/chat_logo2_removedbg.png" alt="CHATTLINE logo" className="brand-logo h-9 w-9 shrink-0 object-contain" />

          <span className="flex min-w-0 flex-col">
            <span className="font-display truncate text-xl font-bold leading-tight tracking-tight text-rail-foreground">
              {APP_NAME}
            </span>

            <span className="mt-0.5 truncate text-xs font-normal text-[#687680]">
              Stay connected. Stay close.
            </span>
          </span>
        </div>

        {recentContacts.length > 0 && (
          <div className="-mx-1 px-1">
            <div className="scrollbar-hide flex flex-nowrap gap-3 overflow-x-auto overscroll-x-contain pb-1">
              {recentContacts.map((chat) => {
                const otherUser = otherUserIn(chat, user!._id);

                return (
                  <button
                    key={otherUser._id}
                    type="button"
                    onClick={() => openChat(chat)}
                    aria-label={`Open chat with ${otherUser.username}`}
                    className="group flex w-12 shrink-0 cursor-pointer flex-col items-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring rounded-lg focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar"
                  >
                    <span className="relative">
                      <UserAvatar
                        profilePic={otherUser.profilePic}
                        name={otherUser.username}
                        className="h-12 w-12 rounded-full ring-1 ring-rail-border transition-colors duration-150 group-hover:ring-signal/60"
                      />
                      {(onlineChats as string[]).includes(otherUser._id) && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-sidebar"></span>
                      )}
                    </span>

                    <span className="w-12 truncate text-center text-[10px] leading-none text-rail-muted">
                      {otherUser.username}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-rail-muted"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onMouseEnter={(e) => e.currentTarget.focus()}
            type="text"
            placeholder="Search people..."
            aria-label="Search people"
            className="h-9 w-full cursor-text rounded-lg border border-rail-border bg-sidebar-search pl-9 pr-3 text-sm text-rail-foreground caret-signal outline-none transition-colors duration-150 placeholder:text-rail-muted/80 hover:border-rail-border/80 focus:border-signal focus:ring-2 focus:ring-signal/20"
          />
        </div>
      </SidebarHeader>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <SidebarContent className="overflow-y-auto">
          <div className="flex flex-col pb-3">
          {/* Section 1 — RECENT CHATS */}
          <div className="pt-3" />

          {getChatsLoader ? (
            <div className="flex w-full justify-center py-6">
              <Loader2 className="animate-spin text-signal size-5" />
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="flex flex-col items-center gap-1 px-6 py-8 text-center">
              <p className="text-sm font-medium text-rail-foreground">
                {chats.length === 0 ? "No conversations yet" : "No matching conversations"}
              </p>
              <p className="text-xs text-rail-muted">
                {chats.length === 0
                  ? "Add someone above to start your first chat."
                  : "Try a different name or search term."}
              </p>
            </div>
          ) : (
            <ul className="px-2 py-1">
              {filteredChats.map((chat: Chat) => {
                const otherUser = otherUserIn(chat, user!._id);

                const whichUserUnseenMessagesCount =
                  chat.firstUserId._id === user!._id
                    ? chat.firstUserUnseenMessagesCount
                    : chat.secondUserUnseenMessagesCount;

                const unreadCount = whichUserUnseenMessagesCount ?? 0;
                const isActive = chat._id === selectedChat?._id;
                const isOnline = (onlineChats as string[]).includes(otherUser._id);

                const messageDate = chat.lastMessageId?.createdAt
                  ? new Date(chat.lastMessageId.createdAt)
                  : chat.updatedAt
                    ? new Date(chat.updatedAt)
                    : chat.createdAt
                      ? new Date(chat.createdAt)
                      : null;

                let timestampLabel = "";
                if (messageDate) {
                  const now = new Date();
                  const isToday =
                    messageDate.getDate() === now.getDate() &&
                    messageDate.getMonth() === now.getMonth() &&
                    messageDate.getFullYear() === now.getFullYear();

                  timestampLabel = isToday
                    ? messageDate.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })
                    : messageDate.toLocaleDateString();
                }

                const preview =
                  (chat.lastMessageId?.image?.length ?? 0) > 0
                    ? "Image"
                    : (chat.lastMessageId?.text?.length ?? 0) > 0
                      ? chat.lastMessageId?.text
                      : "No messages yet";

                return (
                  <li key={chat._id}>
                    <button
                      type="button"
                      onClick={() => openChat(chat)}
                      aria-current={isActive ? "true" : undefined}
                      className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left outline-none transition-colors duration-150 select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-sidebar-ring ${isActive
                        ? "bg-sidebar-accent text-[#054C96] dark:text-white before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-current"
                        : "hover:bg-sidebar-accent/70 active:bg-sidebar-accent"
                        }`}
                    >
                      <span className="relative shrink-0">
                        <UserAvatar
                          profilePic={otherUser.profilePic}
                          name={otherUser.username}
                          className="h-10 w-10 rounded-full ring-1 ring-rail-border"
                        />
                        {
                          isOnline && (
                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-sidebar"></span>
                          )
                        }
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className={`truncate text-sm font-medium ${isActive ? "text-[#054C96] dark:text-white" : "text-rail-foreground"}`}>
                            {otherUser.username}
                          </span>

                          {timestampLabel && (
                            <span className="shrink-0 text-[11px] text-rail-muted">
                              {timestampLabel}
                            </span>
                          )}
                        </span>

                        <span className="mt-0.5 flex items-center justify-between gap-2">
                          <span className={`block truncate text-xs ${unreadCount > 0 ? "font-medium text-rail-foreground" : "text-rail-muted"}`}>
                            {preview}
                          </span>

                          {unreadCount > 0 && (
                            <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-signal px-1 text-[10px] font-semibold text-signal-foreground">
                              {unreadCount}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        </SidebarContent>
        <AddNewUser />
      </div>

      <SidebarFooter
        className="relative border-t border-rail-border p-3"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div ref={dropdownRef}>
          {showMenu && (
            <div className="absolute bottom-full left-3 right-3 z-50 mb-2 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
              <button
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-popover-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                onClick={() => {
                  setShowMenu(false);
                  navigate("/profile");
                }}
              >
                <User size={18} />
                <span>Profile</span>
              </button>

              <div className="border-t border-border" />

              <button
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-destructive transition-colors duration-150 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
                onClick={() => {
                  dispatch(clearAllChatSlice());
                  dispatch(clearMessages());
                  dispatch(logout());
                  disconnectSocket();
                  setShowMenu(false);
                }}
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowMenu((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={showMenu}
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none transition-colors duration-150 hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring cursor-pointer"
          >
            <UserAvatar
              profilePic={user?.profilePic}
              name={user?.username || ""}
              className="h-10 w-10 rounded-full ring-1 ring-rail-border"
            />

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-rail-foreground">
                {user?.username}
              </h3>

              <p className="truncate text-xs text-rail-muted">
                {user?.email}
              </p>
            </div>
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

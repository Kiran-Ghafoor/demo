import { EllipsisVertical } from "lucide-react";
import { SidebarTrigger } from "../ui/sidebar";
import UserAvatar from "./UserAvatar";
import type { AppDispatch, RootState } from "@/store";
import { useDispatch, useSelector } from "react-redux";
import { closeChat } from "@/slices/chatStore";
import { clearMessages } from "@/slices/messageSlice";
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const Header = ({ setProfileOpen }: { setProfileOpen: (open: boolean) => void; }) => {
  const { selectedChat, onlineChats } = useSelector(
    (state: RootState) => state.chat
  );
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  let otherUser: any = null;
  if (selectedChat) {
    otherUser =
      selectedChat!.firstUserId._id === user!._id
        ? selectedChat!.secondUserId
        : selectedChat!.firstUserId;
  }

  const isOnline = selectedChat
    ? (onlineChats as string[]).includes(otherUser._id)
    : false;

  const closeChatandRemoveMessages = () => {
    dispatch(closeChat());
    dispatch(clearMessages());
  }

  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <SidebarTrigger />

        {
          selectedChat && (
            <>
              <div className="relative shrink-0">
                <UserAvatar
                  profilePic={otherUser.profilePic}
                  name={otherUser.username}
                  className="h-10 w-10 rounded-full border border-border"
                />

                {isOnline && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-signal ring-2 ring-background"></span>
                )}
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold leading-tight text-foreground sm:text-base">
                  {otherUser.username}
                </h2>

                <p className={`mt-0.5 flex items-center gap-1.5 text-xs ${isOnline ? "text-signal" : "text-muted-foreground"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-signal" : "bg-muted-foreground/40"}`}></span>
                  {isOnline ? "Online" : "Offline"}
                </p>
              </div>
            </>
          )
        }
      </div>

      {
        selectedChat && (
          <div className="relative shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Chat options" render={<Button variant="outline" />} className="cursor-pointer rounded-full text-muted-foreground hover:bg-accent hover:text-foreground transition-colors duration-150">
                <EllipsisVertical size={20} />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setProfileOpen(true)} className="w-full px-4 py-3 text-left cursor-pointer hover:bg-accent">View profile</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => closeChatandRemoveMessages()} className="w-full px-4 py-3 text-left cursor-pointer hover:bg-accent">Close chat</DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      }
    </header>
  );
};

export default Header;

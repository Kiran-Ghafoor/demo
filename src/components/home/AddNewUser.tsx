import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import axiosInstance from "@/lib/axios";
import { getChats } from "@/slices/chatStore";
import type { AppDispatch } from "@/store";
import type { AxiosError } from "axios";
import { Loader2, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

interface FoundUser {
  _id: string;
  username: string;
  email: string;
  profilePic?: string;
  profilePicture?: string;
}

const AddNewUser = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [user, setUser] = useState<FoundUser | null>(null);
  const [loading, setLoading] = useState(false);

  const findChat = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) return;

    try {
      setLoading(true);

      const response = await axiosInstance.post(
        "/api/v2/chat/find-user",
        { username }
      );

      setUser(response.data.user);
    } catch (error: unknown) {
      setUser(null);
      toast.error(
        (error as AxiosError<{ message?: string }>)?.response?.data?.message || "Failed to find user"
      );
    } finally {
      setLoading(false);
    }
  };

  const addChat = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) return;

    try {
      setLoading(true);

      await axiosInstance.post(
        "/api/v2/chat/add-chat",
        { receiverId: user._id }
      );

      toast.success("Chat added successfully");
      setOpen(false);

      dispatch(getChats());
    } catch (error: unknown) {
      toast.error(
        (error as AxiosError<{ message?: string }>)?.response?.data?.message || "Failed to add chat"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label="Add new person"
        title="Add new person"
        className="absolute right-4 bottom-4 z-20 flex size-14 cursor-pointer items-center justify-center rounded-full bg-signal text-[#F0EEE9] shadow-lg shadow-black/30 transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar"
      >
        <Plus size={30} strokeWidth={2.5} />
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Start a new chat
          </DialogTitle>

          <DialogDescription>
            Search for a person by username and start chatting instantly.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={findChat}
          className="mt-4 flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              placeholder="Search username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-label="Search username"
              className="w-full cursor-text rounded-xl border border-input bg-card py-3 pl-10 pr-4 text-sm text-foreground caret-signal outline-none transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-signal focus:ring-2 focus:ring-signal/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl cursor-pointer bg-signal px-4 py-3 font-medium text-signal-foreground transition-colors duration-150 hover:bg-signal/90 active:bg-signal/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 disabled:opacity-70"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              "Search"
            )}
          </button>
        </form>

        {user && (
          <div className="mt-6 rounded-2xl border border-border bg-muted/60 p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <img
                src={
                  user.profilePic ||
                  user.profilePicture ||
                  "/default-profile.webp"
                }
                alt={user.username}
                className="h-14 w-14 rounded-full border border-border object-cover"
              />

              <div className="flex-1">
                <h3 className="font-semibold text-foreground">
                  {user.username}
                </h3>

                <p className="text-sm text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              onClick={addChat}
              className="mt-4 cursor-pointer w-full flex items-center justify-center rounded-xl bg-signal py-3 font-medium text-signal-foreground transition-colors duration-150 hover:bg-signal/90 active:bg-signal/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                "Start chat"
              )}
            </button>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              You'll be able to message each other right away.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddNewUser;
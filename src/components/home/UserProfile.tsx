import type { RootState } from "@/store";
import { X } from "lucide-react";
import { useSelector } from "react-redux";
import UserAvatar from "./UserAvatar";

type UserProfileProps = {
  profilePic?: string;
  username: string;
  email: string;
  userId: string;
  setProfileOpen: (open: boolean) => void;
};

const UserProfile = ({ profilePic, username, email, userId, setProfileOpen }: UserProfileProps) => {
  const { onlineChats } = useSelector(
    (state: RootState) => state.chat
  );
  const { messages } = useSelector(
    (state: RootState) => state.message
  );

  const getImages = messages.filter((message) => message.image);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-background px-6 py-8 text-center custom-scrollbar">
      <div>
        <button
          type="button"
          onClick={() => setProfileOpen(false)}
          aria-label="Close profile"
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
        >
          <X size={20} />
        </button>

        <UserAvatar
          profilePic={profilePic}
          name={username}
          className="h-32 w-32 sm:h-40 sm:w-40 md:h-52 md:w-52 rounded-full border-4 border-card shadow-sm text-4xl"
        />

        <h1 className="mt-6 font-display text-3xl sm:text-4xl font-semibold text-foreground">
          {username}
        </h1>

        <p className="mt-3 text-sm sm:text-base text-muted-foreground break-all">
          {email}
        </p>

        <p className="mt-1 text-sm text-signal">
          {(onlineChats as string[]).includes(userId)
            ? "Online"
            : "Offline"}
        </p>
      </div>
      <div className="mt-8 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-left font-medium text-lg text-card-foreground">Shared media</h1>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {
            getImages.length === 0 && (
              <p className="col-span-3 text-sm text-muted-foreground">No media shared yet.</p>
            )
          }
          {
            getImages.map((message) => (
              <img
                key={message._id}
                src={message.image}
                alt="Shared"
                className="aspect-square w-full rounded-lg object-cover select-none"
              />
            ))
          }
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
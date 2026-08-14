import { updateChatLastMessage } from "@/slices/chatStore";
import { addNewMessage, sendMessage } from "@/slices/messageSlice";
import type { AppDispatch, RootState } from "@/store";
import { FileImage, Loader2, Send, X } from "lucide-react";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const MessageInput = () => {
  const [message, setMessage] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { selectedChat } = useSelector((state: RootState) => state.chat);
  const { sendMessageLoader } = useSelector((state: RootState) => state.message);
  const { user } = useSelector((state: RootState) => state.auth);
  const receiverId =
    selectedChat!.firstUserId._id === user!._id
      ? selectedChat!.secondUserId._id
      : selectedChat!.firstUserId._id;
  const chatId = selectedChat!._id!;

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImageBase64(reader.result);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim() && !imageBase64) return;

    setMessage("");
    setImageBase64("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    dispatch(sendMessage({ receiverId, chatId, text: message, image: imageBase64 })).then((res) => {
      dispatch(addNewMessage(res.payload));
      dispatch(updateChatLastMessage({ chatId, lastMessageId: res.payload }));
    })
  };

  const removeImage = () => {
    setImageBase64("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openFilePicker = () => {
    if (imageBase64 || sendMessageLoader) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full shrink-0 border-t border-border bg-card px-4 py-3 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center gap-2"
      >
        {imageBase64 && (
          <div className="absolute bottom-16 left-0 flex items-center gap-3 rounded-xl border border-border bg-popover p-2 shadow-sm">
            <img
              src={imageBase64}
              alt="Preview"
              className="h-16 w-16 rounded-lg object-cover"
            />

            <button
              type="button"
              onClick={removeImage}
              aria-label="Remove image"
              className="rounded-full p-1 transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <input
          type="text"
          value={message}
          disabled={sendMessageLoader}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          aria-label="Type a message"
          className="h-11 flex-1 rounded-xl border border-input bg-background px-4 text-sm outline-none transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-signal/70 focus:ring-2 focus:ring-signal/15 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          id="image-upload"
          onChange={handleImageChange}
          className="hidden"
          disabled={!!imageBase64 || sendMessageLoader}
        />

        <label
          htmlFor="image-upload"
          aria-label="Attach image"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openFilePicker();
            }
          }}
          className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E9E7E2] text-signal transition-colors duration-150 hover:bg-signal/10 hover:text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 dark:border-border dark:text-signal dark:hover:bg-signal/10 dark:hover:text-signal ${imageBase64 ? "pointer-events-none cursor-not-allowed opacity-50" : ""}`}
        >
          <FileImage size={18} />
        </label>

        <button
          type="submit"
          disabled={!message.trim() && !imageBase64 || sendMessageLoader}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-signal text-signal-foreground transition-colors duration-150 hover:bg-signal-hover active:bg-signal/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          {sendMessageLoader ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
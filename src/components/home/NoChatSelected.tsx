const NoChatSelected = () => {
  return (
    <div className="flex w-full flex-1 items-start justify-center bg-background px-6 pt-20 sm:pt-24">
    <div className="max-w-md space-y-2 text-center">
      <div className="flex flex-col items-center gap-1">
        <img
          src="/chat_logo2_removedbg.png"
          alt="CHATTLINE logo"
            className="brand-logo h-20 w-20 object-contain"
        />

        <span className="-mt-1 font-display text-lg font-bold tracking-tight text-foreground">
          CHATTLINE
        </span>
      </div>

        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Start a conversation
        </h2>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Choose someone from your recent chats or contacts to begin messaging.
        </p>
      </div>
    </div>
  );
};

export default NoChatSelected;

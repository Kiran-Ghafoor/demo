const AVATAR_COLORS = [
  "#D09A4B",
  "#A35D3B",
  "#6E8B74",
  "#7A5B31",
  "#B0564E",
  "#8C7B5E",
];

const avatarColor = (name: string) => {
  const code = (name.charCodeAt(0) || 65) - 65;
  return AVATAR_COLORS[
    ((code % AVATAR_COLORS.length) + AVATAR_COLORS.length) %
      AVATAR_COLORS.length
  ];
};

interface UserAvatarProps {
  profilePic?: string;
  name: string;
  className?: string;
  alt?: string;
}

const UserAvatar = ({ profilePic, name, className = "", alt }: UserAvatarProps) => {
  if (profilePic) {
    return (
      <img src={profilePic} alt={alt || name} className={className} />
    );
  }

  return (
    <div
      className={`flex items-center justify-center font-medium text-white select-none ${className}`}
      style={{ backgroundColor: avatarColor(name) }}
      role="img"
      aria-label={alt || name}
    >
      <span className="leading-none">{name.charAt(0).toUpperCase()}</span>
    </div>
  );
};

export default UserAvatar;

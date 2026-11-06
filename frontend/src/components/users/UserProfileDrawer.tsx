import {
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  Typography,
} from "@mui/material";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import "./UserProfileDrawer.scss";

import type { User } from "../../types";
import { getFileUrl, getUserFilePath } from "../../utils/fileUtils";

interface UserProfileDrawerProps {
  open: boolean;
  user: User | null;
  viewCount: number;
  onClose: () => void;
}

function formatJoinedDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatAddress(value?: string | null): string {
  if (!value?.trim()) return "—";

  // Preserve spacing between rich-text blocks, then decode entities and
  // return plain text. Never render user-provided HTML as markup.
  const normalizedHtml = value
    .replace(/<\\s*br\\s*\\/?\\s*>/gi, " ")
    .replace(/<\\/\\s*(p|div|li|h[1-6])\\s*>/gi, " ")
    .replace(/<\\s*li\\b[^>]*>/gi, " ");
  const parsed = new DOMParser().parseFromString(normalizedHtml, "text/html");

  return parsed.body.textContent?.replace(/\\s+/g, " ").trim() || "—";
}

function Detail({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <Box className="user-profile-drawer__detail">
      <Typography className="user-profile-drawer__label">{label}</Typography>
      <Typography className="user-profile-drawer__value">{value ?? "—"}</Typography>
    </Box>
  );
}

export default function UserProfileDrawer({
  open,
  user,
  viewCount,
  onClose,
}: UserProfileDrawerProps) {
  const picturePath = user ? getUserFilePath(user, "profile_picture") : null;
  const pictureUrl = getFileUrl(picturePath);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { className: "user-profile-drawer", sx: { width: { xs: "100%", sm: 420 }, maxWidth: "100%" } } }}
    >
      {user && (
        <Box className="user-profile-drawer__content">
          <Box className="user-profile-drawer__header">
            <Box>
              <Typography className="user-profile-drawer__eyebrow">USER PROFILE</Typography>
              <Typography variant="h6" className="user-profile-drawer__title">Profile details</Typography>
            </Box>
            <IconButton onClick={onClose} aria-label="Close profile drawer">
              <CloseOutlinedIcon />
            </IconButton>
          </Box>

          <Box className="user-profile-drawer__identity">
            <Avatar src={pictureUrl ?? undefined} alt={user.name} className="user-profile-drawer__avatar">
              <PersonOutlinedIcon />
            </Avatar>
            <Typography className="user-profile-drawer__name">{user.name}</Typography>
            <Typography className="user-profile-drawer__email">{user.email}</Typography>
            <Typography className="user-profile-drawer__views">
              {viewCount} {viewCount === 1 ? "profile view" : "profile views"} this session
            </Typography>
          </Box>

          <Divider />
          <Box className="user-profile-drawer__section">
            <Typography className="user-profile-drawer__section-title">Personal information</Typography>
            <Detail label="User ID" value={user.id} />
            <Detail label="Age" value={user.age} />
            <Detail label="Gender" value={user.gender} />
            <Detail label="City" value={user.city} />
            <Detail label="Address" value={formatAddress(user.address)} />
          </Box>

          <Divider />
          <Box className="user-profile-drawer__section">
            <Typography className="user-profile-drawer__section-title">Employment details</Typography>
            <Detail label="Department" value={user.department_name} />
            <Detail label="Joined date" value={formatJoinedDate(user.joined_date)} />
            <Detail label="Status" value={user.is_active ? "Active" : "Inactive"} />
          </Box>
        </Box>
      )}
    </Drawer>
  );
}

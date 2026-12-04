import { apiFetch, getAuthToken, saveAuthSession, type AuthUser } from "@/lib/api";
import {
  saveAvatarConfig,
  type AnimId,
  type BorderId,
  type KoalaAvatarConfig,
  type OutfitId,
} from "@/components/ui/KoalaAvatar";

export interface ProfileUser extends AuthUser {
  display_name: string | null;
  avatar_outfit: OutfitId;
  avatar_border: BorderId;
  avatar_anim: AnimId;
}

export interface DashboardSummary {
  total_materi: number | null;
  skor_kuis: number | null;
  kartu_hafal: number | null;
  total_kartu: number | null;
  menit_pomodoro: number | null;
}

// Simpan salinan data server ke browser supaya sidebar & beranda ikut sinkron.
function syncLocal(user: ProfileUser): KoalaAvatarConfig {
  const config: KoalaAvatarConfig = {
    outfit: user.avatar_outfit,
    border: user.avatar_border,
    anim: user.avatar_anim,
    displayName: user.display_name ?? "",
  };
  const token = getAuthToken();
  if (token) saveAuthSession({ user, token });
  saveAvatarConfig(config);
  return config;
}

export async function fetchProfile() {
  const { user } = await apiFetch<{ user: ProfileUser }>("/profil");
  return { user, config: syncLocal(user) };
}

export async function updateAvatar(config: KoalaAvatarConfig) {
  const { user } = await apiFetch<{ user: ProfileUser }>("/profil/avatar", {
    method: "PUT",
    body: JSON.stringify({
      display_name: config.displayName || null,
      avatar_outfit: config.outfit,
      avatar_border: config.border,
      avatar_anim: config.anim,
    }),
  });
  syncLocal(user);
}

export async function updateAccount(payload: {
  name: string;
  email: string;
  current_password?: string;
  password?: string;
  password_confirmation?: string;
}) {
  const { user } = await apiFetch<{ user: ProfileUser }>("/profil", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  syncLocal(user);
  return user;
}

export function fetchDashboardSummary() {
  return apiFetch<DashboardSummary>("/dashboard/summary");
}

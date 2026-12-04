import { getAuthToken } from "@/lib/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export interface LogBelajarApi {
  id: number;
  mata_kuliah: string | null;
  durasi_menit: number;
  waktu_selesai: string; // ISO
}

export interface PomodoroSessionApi {
  id: number;
  mata_kuliah: string | null;
  durasi_menit: number;
  elapsed_seconds: number;
  status: "running" | "paused" | "completed" | "cancelled";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server Laravel (pastikan php artisan serve berjalan)."
    );
  }
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (json as { message?: string }).message || "Permintaan ke server gagal."
    );
  }
  return json as T;
}

export const listLogBelajar = () => request<LogBelajarApi[]>("/log-belajar");

export const getActivePomodoroSession = () =>
  request<{ session: PomodoroSessionApi | null }>("/pomodoro/sessions/active");

export const startPomodoroSession = (body: {
  mata_kuliah: string | null;
  durasi_menit: number;
}) => request<{ session: PomodoroSessionApi }>("/pomodoro/sessions", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const pausePomodoroSession = (id: number) =>
  request<{ session: PomodoroSessionApi }>(`/pomodoro/sessions/${id}/pause`, {
    method: "POST",
  });

export const resumePomodoroSession = (id: number) =>
  request<{ session: PomodoroSessionApi }>(`/pomodoro/sessions/${id}/resume`, {
    method: "POST",
  });

export const completePomodoroSession = (id: number) =>
  request<{ session: PomodoroSessionApi; log: LogBelajarApi }>(
    `/pomodoro/sessions/${id}/complete`,
    { method: "POST" }
  );

export const cancelPomodoroSession = (id: number) =>
  request<void>(`/pomodoro/sessions/${id}`, { method: "DELETE" });

export function formatWaktu(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })} · ${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`;
}
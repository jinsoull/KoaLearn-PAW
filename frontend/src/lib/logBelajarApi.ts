import { getAuthToken } from "@/lib/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export interface LogBelajarApi {
  id: number;
  mata_kuliah: string | null;
  durasi_menit: number;
  waktu_selesai: string; // ISO
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server Laravel (pastikan php artisan serve berjalan)."
    );
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (json as { message?: string }).message || "Permintaan ke server gagal."
    );
  }
  return json as T;
}

export const listLogBelajar = () => request<LogBelajarApi[]>("/log-belajar");

export const createLogBelajar = (body: {
  mata_kuliah: string | null;
  durasi_menit: number;
}) =>
  request<LogBelajarApi>("/log-belajar", {
    method: "POST",
    body: JSON.stringify(body),
  });

export function formatWaktu(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })} · ${d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`;
}
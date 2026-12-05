import { getAuthToken } from "@/lib/api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export interface TugasApi {
  id: number;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  kategori: "Tugas" | "UTS" | "UAS";
  selesai: boolean;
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

export const listTugas = () => request<TugasApi[]>("/tugas");

export const createTugas = (
  body: Pick<TugasApi, "judul" | "tanggal" | "kategori">
) => request<TugasApi>("/tugas", { method: "POST", body: JSON.stringify(body) });

export const updateTugas = (
  id: number,
  body: Partial<Pick<TugasApi, "judul" | "tanggal" | "kategori" | "selesai">>
) =>
  request<TugasApi>(`/tugas/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });

export const deleteTugas = (id: number) =>
  request<{ message: string }>(`/tugas/${id}`, { method: "DELETE" });
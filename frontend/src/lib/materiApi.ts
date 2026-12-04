import { API_URL, apiFetch, getAuthToken, type ApiError } from "@/lib/api";

// Kontrak API yang diharapkan dari backend Materi (feat/be-materi-api):
//   GET    /materi                -> { data: MateriDto[] }
//   POST   /materi                -> multipart: file, nama, mata_kuliah_id -> { data: MateriDto }
//   PATCH  /materi/{id}/bookmark  -> { data: MateriDto }
//   DELETE /materi/{id}
//   GET    /materi/{id}/file      -> isi file (PDF/PNG), pakai Bearer token
export interface MateriDto {
  id: number;
  mata_kuliah_id: number;
  nama: string;
  mata_kuliah: string;
  tipe: "PDF" | "PNG";
  ukuran: number; // byte
  bookmarked: boolean;
}

export async function listMateri() {
  return (await apiFetch<{ data: MateriDto[] }>("/materi")).data;
}

export async function uploadMateri(file: File, nama: string, mataKuliahId: number) {
  const body = new FormData();
  body.append("file", file);
  body.append("nama", nama);
  body.append("mata_kuliah_id", String(mataKuliahId));
  return (await apiFetch<{ data: MateriDto }>("/materi", { method: "POST", body })).data;
}

export function generateQuizFromMateri(
  id: number,
  questionCount: number,
  confirmExternalProcessing: boolean
) {
  return apiFetch<{ kuis: { id: number } }>(`/materi/${id}/generate-quiz`, {
    method: "POST",
    body: JSON.stringify({
      question_count: questionCount,
      confirm_external_processing: confirmExternalProcessing,
    }),
  });
}

export function setBookmark(id: number) {
  return apiFetch(`/materi/${id}/bookmark`, { method: "PATCH" });
}

export function removeMateri(id: number) {
  return apiFetch(`/materi/${id}`, { method: "DELETE" });
}

// <iframe>/<img> tidak bisa mengirim header Authorization, jadi file diambil
// dulu sebagai blob lalu dibuatkan URL sementara.
export async function fetchMateriFile(id: number): Promise<string> {
  const res = await fetch(`${API_URL}/materi/${id}/file`, {
    headers: { Authorization: `Bearer ${getAuthToken()}` },
  });
  if (!res.ok) {
    throw { message: "File tidak bisa dibuka.", status: res.status } as ApiError;
  }
  return URL.createObjectURL(await res.blob());
}

import { apiFetch } from "@/lib/api";

export interface MataKuliahDto {
  id: number;
  kode: string;
  nama: string;
  dosen: string | null;
  warna: string;
  materi_count?: number;
}

export async function listMataKuliah(): Promise<MataKuliahDto[]> {
  const response = await apiFetch<{ data: MataKuliahDto[] }>("/mata-kuliah");
  return response.data;
}

export async function createMataKuliah(payload: {
  kode: string;
  nama: string;
  dosen: string | null;
  warna: string;
}): Promise<MataKuliahDto> {
  const response = await apiFetch<{ data: MataKuliahDto }>("/mata-kuliah", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export function deleteMataKuliah(id: number): Promise<void> {
  return apiFetch<void>(`/mata-kuliah/${id}`, { method: "DELETE" });
}

import { apiFetch } from "@/lib/api";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "mahasiswa";
  created_at: string;
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const response = await apiFetch<{ data: AdminUser[] }>("/admin/users");
  return response.data;
}

export async function updateAdminUserRole(
  userId: number,
  role: AdminUser["role"]
): Promise<AdminUser> {
  const response = await apiFetch<{ data: AdminUser }>(`/admin/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
  return response.data;
}

export function deleteAdminUser(userId: number): Promise<void> {
  return apiFetch<void>(`/admin/users/${userId}`, { method: "DELETE" });
}

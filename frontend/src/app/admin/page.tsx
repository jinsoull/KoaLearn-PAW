"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaModal } from "@/components/ui/KoaModal";
import {
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUserRole,
  type AdminUser,
} from "@/lib/adminApi";
import type { ApiError } from "@/lib/api";

export default function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [savingUserId, setSavingUserId] = useState<number | null>(null);
  const [userError, setUserError] = useState("");
  const [isForbidden, setIsForbidden] = useState(false);

  // Modal Konfirmasi Ubah Role & Hapus Pengguna (anti salah klik)
  const [pendingRoleUser, setPendingRoleUser] = useState<AdminUser | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminUsers()
      .then((data) => {
        if (active) setUsers(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const apiError = error as ApiError;
        if (apiError.status === 403) {
          setIsForbidden(true);
        }
        setUserError(apiError.message || "Daftar pengguna gagal dimuat.");
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function confirmToggleRole() {
    if (!pendingRoleUser) return;
    setSavingUserId(pendingRoleUser.id);
    setUserError("");
    try {
      const updated = await updateAdminUserRole(
        pendingRoleUser.id,
        pendingRoleUser.role === "admin" ? "mahasiswa" : "admin"
      );
      setUsers((current) =>
        current.map((user) => (user.id === updated.id ? updated : user))
      );
      setPendingRoleUser(null);
    } catch (error) {
      const apiError = error as ApiError;
      setUserError(apiError.message || "Role pengguna gagal diperbarui.");
    } finally {
      setSavingUserId(null);
    }
  }

  async function confirmDeleteUser() {
    if (!pendingDeleteUser) return;
    setSavingUserId(pendingDeleteUser.id);
    setUserError("");
    try {
      await deleteAdminUser(pendingDeleteUser.id);
      setUsers((current) =>
        current.filter((user) => user.id !== pendingDeleteUser.id)
      );
      setPendingDeleteUser(null);
    } catch (error) {
      const apiError = error as ApiError;
      setUserError(apiError.message || "Pengguna gagal dihapus.");
    } finally {
      setSavingUserId(null);
    }
  }

  return (
    <KoaAppShell cornerKoala="calm">
      {() => (
        <div className="mx-auto max-w-[1140px] space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="font-display text-[28px] font-semibold text-koa-text">
              Panel Admin
            </h1>
          </div>

          {/* Main Card */}
          {isForbidden ? (
            <KoaCard className="px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-koa-error-bg text-koa-error-text">
                <ShieldAlert size={28} />
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-koa-text">
                403 · Akses Khusus Admin
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-koa-muted">
                Halaman Panel Admin hanya dapat dibuka oleh akun dengan peran
                Admin. Kembali ke Beranda untuk melanjutkan belajarmu.
              </p>
              <div className="mt-6 flex justify-center">
                <Link href="/dashboard">
                  <KoaButton variant="primary" className="h-11 rounded-xl px-6">
                    Kembali ke Beranda
                  </KoaButton>
                </Link>
              </div>
            </KoaCard>
          ) : (
          <KoaCard className="p-5 sm:p-6">
            <div className="space-y-3">
              {userError && (
                <p
                  role="alert"
                  className="rounded-xl border border-koa-error-text bg-koa-error-bg px-4 py-3 text-sm font-semibold text-koa-error-text"
                >
                  {userError}
                </p>
              )}
              {loadingUsers ? (
                <p className="py-4 text-sm font-semibold text-koa-muted">
                  Memuat daftar pengguna...
                </p>
              ) : users.length === 0 && !userError ? (
                <p className="py-4 text-sm font-semibold text-koa-muted">
                  Belum ada pengguna.
                </p>
              ) : null}
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-koa-border px-5 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-koa-text">{u.name}</p>
                    <p className="text-xs font-semibold text-koa-muted">
                      {u.email}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                        u.role === "admin"
                          ? "bg-[#FDF0D5] text-[#6F4817]"
                          : "bg-koa-chip text-koa-green-dark"
                      }`}
                    >
                      {u.role === "admin" ? "Admin" : "Mahasiswa"}
                    </span>
                    <button
                      type="button"
                      disabled={savingUserId !== null}
                      onClick={() => setPendingRoleUser(u)}
                      className="rounded-full bg-koa-chip px-3.5 py-1.5 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
                    >
                      Ubah role
                    </button>
                    <button
                      type="button"
                      disabled={savingUserId !== null}
                      onClick={() => setPendingDeleteUser(u)}
                      className="rounded-full bg-[#FDECEB] px-3.5 py-1.5 text-xs font-bold text-[#C9433B] transition-colors hover:bg-[#FADAD7] cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </KoaCard>
          )}

          {/* Modal Konfirmasi Ubah Role */}
          <KoaModal
            open={Boolean(pendingRoleUser)}
            title="Konfirmasi ubah role"
            subtitle="Perubahan hak akses berlaku segera setelah dikonfirmasi."
            onClose={() => setPendingRoleUser(null)}
            maxWidthClass="max-w-md"
          >
            {pendingRoleUser && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-koa-border bg-koa-canvas p-4 text-sm">
                  <p className="font-bold text-koa-text">
                    {pendingRoleUser.name}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingRoleUser.email}
                  </p>
                  <p className="mt-2.5 text-xs font-semibold text-koa-text">
                    Role akan diubah dari{" "}
                    <span className="font-extrabold text-koa-wood">
                      {pendingRoleUser.role === "admin" ? "Admin" : "Mahasiswa"}
                    </span>{" "}
                    menjadi{" "}
                    <span className="font-extrabold text-koa-green">
                      {pendingRoleUser.role === "admin" ? "Mahasiswa" : "Admin"}
                    </span>
                    .
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingRoleUser(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="primary"
                    isLoading={savingUserId === pendingRoleUser.id}
                    loadingText="Menyimpan..."
                    onClick={confirmToggleRole}
                  >
                    Ya, ubah role
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

          {/* Modal Konfirmasi Hapus Pengguna */}
          <KoaModal
            open={Boolean(pendingDeleteUser)}
            title="Hapus pengguna?"
            subtitle="Tindakan ini akan menghapus akun dari daftar pengguna aktif."
            onClose={() => setPendingDeleteUser(null)}
            maxWidthClass="max-w-md"
          >
            {pendingDeleteUser && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#E99A95] bg-[#FDECEB] p-4 text-sm">
                  <p className="font-bold text-koa-text">
                    {pendingDeleteUser.name}
                  </p>
                  <p className="text-xs text-koa-muted">
                    {pendingDeleteUser.email} · {pendingDeleteUser.role === "admin" ? "Admin" : "Mahasiswa"}
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <KoaButton
                    variant="outline"
                    onClick={() => setPendingDeleteUser(null)}
                  >
                    Batal
                  </KoaButton>
                  <KoaButton
                    variant="danger"
                    isLoading={savingUserId === pendingDeleteUser.id}
                    loadingText="Menghapus..."
                    onClick={confirmDeleteUser}
                  >
                    Ya, hapus pengguna
                  </KoaButton>
                </div>
              </div>
            )}
          </KoaModal>

        </div>
      )}
    </KoaAppShell>
  );
}

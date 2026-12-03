"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaModal } from "@/components/ui/KoaModal";
import { INITIAL_MATA_KULIAH, type MataKuliahItem } from "@/lib/studyData";

interface AdminUser {
  id: number;
  nama: string;
  email: string;
  role: "Admin" | "Mahasiswa";
}

const INITIAL_USERS: AdminUser[] = [
  {
    id: 1,
    nama: "Aisyah Berlianti Afriandi",
    email: "haisyahrlaf@student.ub.ac.id",
    role: "Admin",
  },
  {
    id: 2,
    nama: "Cici Ramadhani",
    email: "cici.r@student.ub.ac.id",
    role: "Admin",
  },
  {
    id: 3,
    nama: "Mufidah Samlawi",
    email: "mufidah.s@student.ub.ac.id",
    role: "Mahasiswa",
  },
  {
    id: 4,
    nama: "Mauliddya Nabilla",
    email: "mauliddya.n@student.ub.ac.id",
    role: "Mahasiswa",
  },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"users" | "matkul">("users");
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_USERS);
  const [matkulList, setMatkulList] =
    useState<MataKuliahItem[]>(INITIAL_MATA_KULIAH);

  // Modal Tambah Mata Kuliah
  const [modalOpen, setModalOpen] = useState(false);
  const [kodeBaru, setKodeBaru] = useState("");
  const [namaBaru, setNamaBaru] = useState("");
  const [dosenBaru, setDosenBaru] = useState("");

  function toggleRole(id: number) {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, role: u.role === "Admin" ? "Mahasiswa" : "Admin" }
          : u
      )
    );
  }

  function deleteUser(id: number) {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }

  function handleAddMatkul(e: React.FormEvent) {
    e.preventDefault();
    if (!namaBaru.trim()) return;
    setMatkulList((prev) => [
      {
        id: Date.now(),
        kode: kodeBaru.trim() || "CIF61099",
        nama: namaBaru.trim(),
        dosen: dosenBaru.trim() || "Tim Dosen FILKOM",
        warna: "#2E8555",
        totalMateri: 0,
        selesaiMateri: 0,
        terakhirDibuka: "Baru dibuat",
      },
      ...prev,
    ]);
    setKodeBaru("");
    setNamaBaru("");
    setDosenBaru("");
    setActiveTab("matkul");
    setModalOpen(false);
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
            <KoaButton
              variant="primary"
              onClick={() => setModalOpen(true)}
              className="h-11 rounded-xl px-5"
            >
              <Plus size={16} />
              <span>Tambah mata kuliah</span>
            </KoaButton>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "users"
                  ? "bg-koa-green text-white"
                  : "bg-koa-chip text-koa-green-dark"
              }`}
            >
              Kelola pengguna ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("matkul")}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "matkul"
                  ? "bg-koa-green text-white"
                  : "bg-koa-chip text-koa-green-dark"
              }`}
            >
              Kelola mata kuliah ({matkulList.length})
            </button>
          </div>

          {/* Main Card */}
          <KoaCard className="p-5 sm:p-6">
            {activeTab === "users" ? (
              <div className="space-y-3">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-koa-border px-5 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-koa-text">{u.nama}</p>
                      <p className="text-xs font-semibold text-koa-muted">
                        {u.email}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                          u.role === "Admin"
                            ? "bg-[#FDF0D5] text-[#6F4817]"
                            : "bg-koa-chip text-koa-green-dark"
                        }`}
                      >
                        {u.role}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleRole(u.id)}
                        className="rounded-full bg-koa-chip px-3.5 py-1.5 text-xs font-bold text-koa-green-dark transition-colors hover:bg-[#CBEED9] cursor-pointer"
                      >
                        Ubah role
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(u.id)}
                        className="rounded-full bg-[#FDECEB] px-3.5 py-1.5 text-xs font-bold text-[#C9433B] transition-colors hover:bg-[#FADAD7] cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {matkulList.map((mk) => (
                  <div
                    key={mk.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-koa-border px-5 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-koa-text">
                        {mk.nama}
                      </p>
                      <p className="text-xs font-semibold text-koa-muted">
                        {mk.kode} · {mk.dosen}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setMatkulList((prev) =>
                          prev.filter((item) => item.id !== mk.id)
                        )
                      }
                      className="self-start rounded-full bg-[#FDECEB] px-3.5 py-1.5 text-xs font-bold text-[#C9433B] hover:bg-[#FADAD7] sm:self-center cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            )}
          </KoaCard>

          {/* Modal Tambah Mata Kuliah */}
          <KoaModal
            open={modalOpen}
            title="Tambah mata kuliah"
            subtitle="Tambahkan mata kuliah baru ke katalog KoaLearn."
            onClose={() => setModalOpen(false)}
          >
            <form onSubmit={handleAddMatkul} className="space-y-4">
              <KoaInput
                label="Kode mata kuliah"
                placeholder="Contoh: CIF61020"
                value={kodeBaru}
                onChange={(e) => setKodeBaru(e.target.value)}
              />
              <KoaInput
                label="Nama mata kuliah"
                placeholder="Contoh: Jaringan Komputer"
                value={namaBaru}
                onChange={(e) => setNamaBaru(e.target.value)}
                required
              />
              <KoaInput
                label="Dosen pengampu"
                placeholder="Contoh: Tim Dosen FILKOM"
                value={dosenBaru}
                onChange={(e) => setDosenBaru(e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <KoaButton
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                >
                  Batal
                </KoaButton>
                <KoaButton type="submit" variant="primary">
                  Simpan mata kuliah
                </KoaButton>
              </div>
            </form>
          </KoaModal>
        </div>
      )}
    </KoaAppShell>
  );
}

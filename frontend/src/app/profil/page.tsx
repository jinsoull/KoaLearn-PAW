"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import {
  DEFAULT_AVATAR_CONFIG,
  KoalaAvatar,
  loadAvatarConfig,
  saveAvatarConfig,
  type AnimId,
  type BorderId,
  type OutfitId,
} from "@/components/ui/KoalaAvatar";
import { logoutRequest } from "@/lib/api";

const OUTFITS: { id: OutfitId; label: string; locked?: string }[] = [
  { id: "none", label: "Tanpa baju" },
  { id: "hoodie", label: "Hoodie coklat" },
  { id: "kemeja", label: "Kemeja hijau" },
  { id: "toga", label: "Toga wisuda" },
  { id: "topi", label: "Topi Santai", locked: "Streak 14 hari" },
];

const BORDERS: { id: BorderId; label: string; locked?: string }[] = [
  { id: "none", label: "Tanpa border" },
  { id: "hijau", label: "Hijau polos" },
  { id: "coklat", label: "Coklat ganda" },
  { id: "gradasi", label: "Gradasi" },
  { id: "cahaya", label: "Cahaya" },
  { id: "aurora", label: "Aurora", locked: "20 kuis" },
];

const ANIMS: { id: AnimId; label: string }[] = [
  { id: "diam", label: "Diam" },
  { id: "goyang", label: "Goyang" },
  { id: "melayang", label: "Melayang" },
  { id: "kilau", label: "Kilau" },
];

export default function ProfilPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"kustom" | "akun">("kustom");
  const [outfit, setOutfit] = useState<OutfitId>("none");
  const [border, setBorder] = useState<BorderId>("none");
  const [anim, setAnim] = useState<AnimId>("diam");
  const [displayName, setDisplayName] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const saved = loadAvatarConfig();
    setOutfit(saved.outfit);
    setBorder(saved.border);
    setAnim(saved.anim);
    if (saved.displayName) setDisplayName(saved.displayName);
  }, []);

  function handleSaveAvatar() {
    saveAvatarConfig({
      outfit,
      border,
      anim,
      displayName: displayName.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  function handleResetAvatar() {
    setOutfit(DEFAULT_AVATAR_CONFIG.outfit);
    setBorder(DEFAULT_AVATAR_CONFIG.border);
    setAnim(DEFAULT_AVATAR_CONFIG.anim);
    setDisplayName("");
    saveAvatarConfig(DEFAULT_AVATAR_CONFIG);
  }

  async function handleLogout() {
    await logoutRequest();
    router.replace("/login");
  }

  return (
    <KoaAppShell>
      {(user) => {
        const currentName = displayName || user.name || "Koalaner";

        return (
          <div className="mx-auto max-w-[1140px] space-y-6">
            {/* Header + Tabs */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="font-display text-[28px] font-semibold text-koa-text">
                Profil
              </h1>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab("kustom")}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    tab === "kustom"
                      ? "bg-koa-green text-white"
                      : "bg-koa-chip text-koa-green-dark"
                  }`}
                >
                  Kustomisasi Koala
                </button>
                <button
                  type="button"
                  onClick={() => setTab("akun")}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    tab === "akun"
                      ? "bg-koa-green text-white"
                      : "bg-koa-chip text-koa-green-dark"
                  }`}
                >
                  Ubah Data Akun
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Profile Preview Card */}
              <KoaCard className="h-fit p-6 text-center lg:col-span-4">
                <KoalaAvatar
                  outfit={outfit}
                  border={border}
                  anim={anim}
                  size={120}
                />

                <h2 className="mt-4 font-display text-xl font-semibold text-koa-text">
                  {currentName}
                </h2>
                <p className="mt-1 text-xs font-semibold text-koa-muted">
                  Skor 86 · streak 7 hari
                </p>

                <div className="mt-4">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={user.name || "Koalaner"}
                    className="h-11 w-full rounded-xl border border-koa-border bg-white px-3.5 text-sm font-semibold text-koa-text focus:border-koa-green-focus focus:outline-none"
                  />
                </div>

                {savedNotice && (
                  <p className="mt-2 text-xs font-bold text-koa-green">
                    Perubahan avatar &amp; profil tersimpan!
                  </p>
                )}

                <div className="mt-4 flex items-center justify-center gap-2">
                  <KoaButton
                    variant="primary"
                    onClick={handleSaveAvatar}
                    className="h-10 rounded-xl px-5 text-sm"
                  >
                    Simpan
                  </KoaButton>
                  <button
                    type="button"
                    onClick={handleResetAvatar}
                    className="h-10 rounded-full bg-koa-chip px-4 text-xs font-bold text-koa-green-dark hover:bg-[#CBEED9] cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-4 h-11 w-full rounded-xl border border-[#E99A95] bg-[#FDECEB] text-sm font-bold text-[#C9433B] transition-colors hover:bg-[#FADAD7] cursor-pointer"
                >
                  Keluar dari akun
                </button>
              </KoaCard>

              {/* Right Customization / Account Panels */}
              <div className="space-y-5 lg:col-span-8">
                {tab === "kustom" ? (
                  <>
                    {/* Baju */}
                    <KoaCard className="p-6">
                      <h3 className="mb-3.5 font-display text-base font-semibold text-koa-text">
                        Baju
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        {OUTFITS.map((item) => {
                          const active = outfit === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={Boolean(item.locked)}
                              onClick={() => setOutfit(item.id)}
                              className={`flex flex-col items-center rounded-2xl border p-3 text-center transition-all ${
                                item.locked
                                  ? "cursor-not-allowed border-koa-border bg-koa-canvas/60 opacity-65"
                                  : active
                                    ? "border-koa-green bg-[#E2F4EA] cursor-pointer"
                                    : "border-koa-border bg-white hover:border-koa-green/40 cursor-pointer"
                              }`}
                            >
                              <KoalaAvatar
                                outfit={item.id}
                                border="none"
                                anim="diam"
                                size={44}
                              />
                              <span className="mt-2 text-xs font-bold text-koa-text">
                                {item.label}
                              </span>
                              {item.locked && (
                                <span className="mt-0.5 text-[10px] font-semibold text-koa-muted">
                                  {item.locked}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </KoaCard>

                    {/* Border */}
                    <KoaCard className="p-6">
                      <h3 className="mb-3.5 font-display text-base font-semibold text-koa-text">
                        Border
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                        {BORDERS.map((item) => {
                          const active = border === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={Boolean(item.locked)}
                              onClick={() => setBorder(item.id)}
                              className={`flex flex-col items-center rounded-2xl border p-3 text-center transition-all ${
                                item.locked
                                  ? "cursor-not-allowed border-koa-border bg-koa-canvas/60 opacity-65"
                                  : active
                                    ? "border-koa-green bg-[#E2F4EA] cursor-pointer"
                                    : "border-koa-border bg-white hover:border-koa-green/40 cursor-pointer"
                              }`}
                            >
                              <KoalaAvatar
                                outfit="none"
                                border={item.id}
                                anim="diam"
                                size={42}
                              />
                              <span className="mt-2 text-xs font-bold text-koa-text">
                                {item.label}
                              </span>
                              {item.locked && (
                                <span className="mt-0.5 text-[10px] font-semibold text-koa-muted">
                                  {item.locked}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </KoaCard>

                    {/* Efek animasi */}
                    <KoaCard className="p-6">
                      <h3 className="mb-3.5 font-display text-base font-semibold text-koa-text">
                        Efek animasi
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {ANIMS.map((item) => {
                          const active = anim === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setAnim(item.id)}
                              className={`flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all cursor-pointer ${
                                active
                                  ? "border-koa-green bg-[#E2F4EA]"
                                  : "border-koa-border bg-white hover:border-koa-green/40"
                              }`}
                            >
                              <KoalaAvatar
                                outfit="none"
                                border="none"
                                anim={item.id}
                                size={44}
                              />
                              <span className="mt-2 text-xs font-bold text-koa-text">
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </KoaCard>
                  </>
                ) : (
                  <KoaCard className="p-6">
                    <h3 className="font-display text-lg font-semibold text-koa-text">
                      Ubah Data Akun
                    </h3>
                    <p className="mt-1 text-xs text-koa-muted">
                      Kelola informasi dasar akun KoaLearn kamu.
                    </p>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setSavedNotice(true);
                        setTimeout(() => setSavedNotice(false), 2500);
                      }}
                      className="mt-5 space-y-4"
                    >
                      <KoaInput
                        label="Nama lengkap"
                        defaultValue={user.name}
                      />
                      <KoaInput
                        label="Email"
                        type="email"
                        defaultValue={user.email}
                      />
                      <KoaInput
                        label="Password baru (opsional)"
                        type="password"
                        placeholder="Kosongkan jika tidak ingin mengubah"
                      />
                      <div className="flex justify-end">
                        <KoaButton type="submit" variant="primary">
                          Simpan perubahan
                        </KoaButton>
                      </div>
                    </form>
                  </KoaCard>
                )}
              </div>
            </div>
          </div>
        );
      }}
    </KoaAppShell>
  );
}

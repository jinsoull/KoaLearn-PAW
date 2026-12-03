"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KoaAppShell } from "@/components/layout/KoaAppShell";
import { KoaCard } from "@/components/ui/KoaCard";
import { KoaButton } from "@/components/ui/KoaButton";
import { KoaInput } from "@/components/ui/KoaInput";
import { logoutRequest } from "@/lib/api";

type OutfitId = "none" | "hoodie" | "kemeja" | "toga" | "topi";
type BorderId = "none" | "hijau" | "coklat" | "gradasi" | "cahaya" | "aurora";
type AnimId = "diam" | "goyang" | "melayang" | "kilau";

function CustomizableKoalaAvatar({
  outfit,
  border,
  anim,
  size = 112,
}: {
  outfit: OutfitId;
  border: BorderId;
  anim: AnimId;
  size?: number;
}) {
  const borderClass =
    border === "hijau"
      ? "ring-4 ring-koa-green"
      : border === "coklat"
        ? "ring-4 ring-koa-wood ring-offset-2 ring-offset-[#F4E6D8]"
        : border === "gradasi"
          ? "ring-4 ring-[#C78B3B]"
          : border === "cahaya"
            ? "ring-4 ring-koa-green shadow-[0_0_20px_rgba(46,133,85,0.4)]"
            : border === "aurora"
              ? "ring-4 ring-[#7D88D9]"
              : "";

  const animClass =
    anim === "goyang"
      ? "animate-pulse"
      : anim === "melayang"
        ? "-translate-y-1 transition-transform"
        : "";

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative mx-auto flex items-center justify-center rounded-full bg-[#E1F3E9] ${borderClass} ${animClass}`}
    >
      <svg
        width={Math.round(size * 0.82)}
        height={Math.round(size * 0.82)}
        viewBox="0 0 92 92"
        fill="none"
        aria-hidden="true"
      >
        {/* Topi Santai / Toga */}
        {outfit === "toga" && (
          <g>
            <polygon points="46,6 72,17 46,26 20,17" fill="#2C231D" />
            <rect x="34" y="19" width="24" height="8" rx="3" fill="#2C231D" />
            <path d="M70 17V29" stroke="#FFE382" strokeWidth="2" />
          </g>
        )}
        {outfit === "topi" && (
          <path d="M26 24C30 12 62 12 66 24H26Z" fill="#E8B84B" />
        )}

        {/* Ears */}
        <circle cx="19" cy="37" r="14" fill="#B5B2AD" />
        <circle cx="73" cy="37" r="14" fill="#B5B2AD" />
        <circle cx="19" cy="37" r="8" fill="#E4DCD6" />
        <circle cx="73" cy="37" r="8" fill="#E4DCD6" />

        {/* Head */}
        <ellipse cx="46" cy="46" rx="25" ry="22" fill="#C2BEB9" />

        {/* Closed cozy eyes */}
        <path
          d="M32 43C34.2 45.5 37.5 45.5 39.5 43"
          stroke="#2C231D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M52.5 43C54.5 45.5 57.8 45.5 60 43"
          stroke="#2C231D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Nose */}
        <ellipse cx="46" cy="51" rx="5.5" ry="7.5" fill="#3D312B" />

        {/* Body / Outfit */}
        {outfit === "hoodie" && (
          <path d="M25 84C27 70 65 70 67 84H25Z" fill="#6E4B38" />
        )}
        {outfit === "kemeja" && (
          <path d="M25 84C27 70 65 70 67 84H25Z" fill="#2E8555" />
        )}
        {outfit === "toga" && (
          <path d="M25 84C27 70 65 70 67 84H25Z" fill="#2C231D" />
        )}
        {(outfit === "none" || outfit === "topi") && (
          <path d="M28 84C30 72 62 72 64 84H28Z" fill="#B8B4AF" />
        )}

        {/* Kilau sparkles */}
        {anim === "kilau" && (
          <>
            <path
              d="M16 14L18 19L23 21L18 23L16 28L14 23L9 21L14 19L16 14Z"
              fill="#F2C84B"
            />
            <path
              d="M78 16L79.5 20L83.5 21.5L79.5 23L78 27L76.5 23L72.5 21.5L76.5 20L78 16Z"
              fill="#F2C84B"
            />
          </>
        )}
      </svg>
    </div>
  );
}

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
                <CustomizableKoalaAvatar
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
                    onClick={() => {
                      setSavedNotice(true);
                      setTimeout(() => setSavedNotice(false), 2500);
                    }}
                    className="h-10 rounded-xl px-5 text-sm"
                  >
                    Simpan
                  </KoaButton>
                  <button
                    type="button"
                    onClick={() => {
                      setOutfit("none");
                      setBorder("none");
                      setAnim("diam");
                      setDisplayName("");
                    }}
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
                              <CustomizableKoalaAvatar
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
                              <CustomizableKoalaAvatar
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
                              <CustomizableKoalaAvatar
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

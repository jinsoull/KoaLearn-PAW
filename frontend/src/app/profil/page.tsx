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
import { logoutRequest, type ApiError } from "@/lib/api";
import {
  fetchDashboardSummary,
  fetchProfile,
  updateAccount,
  updateAvatar,
} from "@/lib/profileApi";
import { fetchStreakSummary } from "@/lib/studyApi";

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
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [account, setAccount] = useState<{ name: string; email: string } | null>(null);
  const [skorKuis, setSkorKuis] = useState<number | null>(null);
  const [streakAktif, setStreakAktif] = useState<number | null>(null);

  useEffect(() => {
    fetchDashboardSummary()
      .then((res) => setSkorKuis(res.skor_kuis))
      .catch(() => {});
    fetchStreakSummary()
      .then((res) => setStreakAktif(res.streak_aktif))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const saved = loadAvatarConfig();
    setOutfit(saved.outfit);
    setBorder(saved.border);
    setAnim(saved.anim);
    if (saved.displayName) setDisplayName(saved.displayName);

    fetchProfile()
      .then(({ user, config }) => {
        setOutfit(config.outfit);
        setBorder(config.border);
        setAnim(config.anim);
        setDisplayName(config.displayName ?? "");
        setAccount({ name: user.name, email: user.email });
      })
      .catch((err: ApiError) => setNotice({ ok: false, text: err.message }));
  }, []);

  // Ambil pesan validasi pertama dari Laravel kalau ada.
  function errorText(err: unknown) {
    const e = err as ApiError;
    return Object.values(e.errors ?? {})[0]?.[0] ?? e.message;
  }

  async function persistAvatar(
    config: Parameters<typeof saveAvatarConfig>[0],
    successText: string
  ) {
    setSaving(true);
    setNotice(null);
    try {
      await updateAvatar(config);
      setNotice({ ok: true, text: successText });
    } catch (err) {
      setNotice({ ok: false, text: errorText(err) });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const password = String(form.get("password") ?? "");
    setSaving(true);
    setNotice(null);
    try {
      const user = await updateAccount({
        name: String(form.get("name")),
        email: String(form.get("email")),
        ...(password
          ? {
              current_password: String(form.get("current_password")),
              password,
              password_confirmation: String(form.get("password_confirmation")),
            }
          : {}),
      });
      setAccount({ name: user.name, email: user.email });
      formElement.reset();
      setNotice({ ok: true, text: "Data akun tersimpan!" });
    } catch (err) {
      setNotice({ ok: false, text: errorText(err) });
    } finally {
      setSaving(false);
    }
  }

  function handleSaveAvatar() {
    persistAvatar(
      { outfit, border, anim, displayName: displayName.trim() },
      "Perubahan avatar & profil tersimpan!"
    );
  }

  function handleResetAvatar() {
    setOutfit(DEFAULT_AVATAR_CONFIG.outfit);
    setBorder(DEFAULT_AVATAR_CONFIG.border);
    setAnim(DEFAULT_AVATAR_CONFIG.anim);
    setDisplayName("");
    persistAvatar(DEFAULT_AVATAR_CONFIG, "Avatar dikembalikan ke awal.");
  }

  async function handleLogout() {
    await logoutRequest();
    router.replace("/login");
  }

  return (
    <KoaAppShell>
      {(user) => {
        const accountName = account?.name ?? user.name;
        const currentName = displayName || accountName || "Koalaner";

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
                  Skor {skorKuis ?? "—"} · streak {streakAktif ?? 0} hari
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

                {notice && (
                  <p
                    role="status"
                    className={`mt-2 text-xs font-bold ${
                      notice.ok ? "text-koa-green" : "text-koa-error-text"
                    }`}
                  >
                    {notice.text}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-center gap-2">
                  <KoaButton
                    variant="primary"
                    onClick={handleSaveAvatar}
                    disabled={saving}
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
                      key={account ? `${account.name}|${account.email}` : "lokal"}
                      onSubmit={handleSaveAccount}
                      className="mt-5 space-y-4"
                    >
                      <KoaInput
                        label="Nama lengkap"
                        name="name"
                        required
                        defaultValue={accountName}
                      />
                      <KoaInput
                        label="Email"
                        name="email"
                        type="email"
                        required
                        defaultValue={account?.email ?? user.email}
                      />
                      <KoaInput
                        label="Password baru (opsional)"
                        name="password"
                        type="password"
                        minLength={8}
                        placeholder="Kosongkan jika tidak ingin mengubah"
                      />
                      <KoaInput
                        label="Ulangi password baru"
                        name="password_confirmation"
                        type="password"
                      />
                      <KoaInput
                        label="Password lama (wajib jika ganti password)"
                        name="current_password"
                        type="password"
                      />
                      <div className="flex justify-end">
                        <KoaButton type="submit" variant="primary" disabled={saving}>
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
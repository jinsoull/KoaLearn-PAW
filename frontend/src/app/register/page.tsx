"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { WoodBrandPanel, KoalaMascot } from "@/components/auth/WoodBrandPanel";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaButton } from "@/components/ui/KoaButton";
import { registerRequest, saveAuthSession, type ApiError } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    password_confirmation?: string;
  }>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGeneralError(null);

    const nextErrors: typeof fieldErrors = {};
    if (!name.trim()) nextErrors.name = "Nama lengkap wajib diisi.";
    if (!email.trim()) {
      nextErrors.email = "Email mahasiswa wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Format email tidak valid.";
    }
    if (password.length < 8) {
      nextErrors.password = "Kata sandi minimal 8 karakter.";
    }
    if (password !== passwordConfirmation) {
      nextErrors.password_confirmation = "Konfirmasi kata sandi tidak sama.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      const data = await registerRequest({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      saveAuthSession(data);
      router.push("/dashboard");
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.errors) {
        setFieldErrors({
          name: apiErr.errors.name?.[0],
          email: apiErr.errors.email?.[0],
          password: apiErr.errors.password?.[0],
        });
      }
      setGeneralError(
        apiErr.message || "Pendaftaran gagal. Periksa kembali data kamu."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-koa-canvas">
      <WoodBrandPanel subtitle="Mulai rapikan materi kuliah, buat kuis & flashcard sendiri, dan catat jadwal ujianmu bersama KoaLearn." />

      {/* Right Form Stage */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
          <KoalaMascot size={36} />
          <span className="font-display text-2xl font-semibold text-koa-wood">
            KoaLearn
          </span>
        </div>

        <div className="w-full max-w-[450px] rounded-[20px] border border-koa-border bg-koa-card p-8 sm:p-9 shadow-[0_4px_14px_rgba(44,35,29,0.05)]">
          <div className="mb-5">
            <h2 className="font-display text-[30px] font-semibold leading-tight text-koa-text">
              Daftar akun baru
            </h2>
            <p className="mt-1 text-[15px] text-koa-muted">
              Mulai rapikan materi dan jadwal kuliahmu.
            </p>
          </div>

          {generalError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-koa-error-text bg-koa-error-bg px-3.5 py-3 text-[13px] font-semibold text-koa-error-text"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            <KoaInput
              label="Nama lengkap"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Aisyah Berlianti Afriandi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name}
              disabled={isLoading}
            />

            <KoaInput
              label="Email mahasiswa"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="haisyahrlaf@student.ub.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              disabled={isLoading}
            />

            <KoaInput
              label="Kata sandi"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              disabled={isLoading}
            />

            <KoaInput
              label="Konfirmasi kata sandi"
              type="password"
              name="password_confirmation"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              error={fieldErrors.password_confirmation}
              disabled={isLoading}
            />

            <div className="pt-2">
              <KoaButton
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isLoading}
                loadingText="Memproses..."
              >
                Buat akun
              </KoaButton>
            </div>
          </form>

          <p className="mt-5 text-center text-[13px] text-koa-muted">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-bold text-koa-green hover:text-koa-green-dark hover:underline"
            >
              Masuk sekarang
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

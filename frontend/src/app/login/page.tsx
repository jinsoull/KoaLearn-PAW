"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { WoodBrandPanel, KoalaMascot } from "@/components/auth/WoodBrandPanel";
import { KoaInput } from "@/components/ui/KoaInput";
import { KoaButton } from "@/components/ui/KoaButton";
import { loginRequest, saveAuthSession, type ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGeneralError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      nextErrors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Format email tidak valid.";
    }
    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      const data = await loginRequest({ email: email.trim(), password });
      saveAuthSession(data);
      router.push("/dashboard");
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.errors) {
        setFieldErrors({
          email: apiErr.errors.email?.[0],
          password: apiErr.errors.password?.[0],
        });
      }
      setGeneralError(
        apiErr.message || "Email atau kata sandi salah. Silakan coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-koa-canvas">
      <WoodBrandPanel />

      {/* Right Form Stage */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8">
        {/* Mobile Brand Header */}
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
          <KoalaMascot size={36} />
          <span className="font-display text-2xl font-semibold text-koa-wood">
            KoaLearn
          </span>
        </div>

        <div className="w-full max-w-[440px] rounded-[20px] border border-koa-border bg-koa-card p-8 sm:p-9 shadow-[0_4px_14px_rgba(44,35,29,0.05)]">
          <div className="mb-6">
            <h2 className="font-display text-[30px] font-semibold leading-tight text-koa-text">
              Masuk ke KoaLearn
            </h2>
            <p className="mt-1.5 text-[15px] text-koa-muted">
              Lanjutkan streak belajar kamu hari ini.
            </p>
          </div>

          {generalError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-koa-error-text bg-koa-error-bg px-3.5 py-3 text-[13px] font-semibold text-koa-error-text"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <KoaInput
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="nama@student.ub.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              disabled={isLoading}
            />

            <KoaInput
              label="Kata sandi"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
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
                Masuk
              </KoaButton>
            </div>
          </form>

          <p className="mt-6 text-center text-[13px] text-koa-muted">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-bold text-koa-green hover:text-koa-green-dark hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

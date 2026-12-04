import Link from "next/link";
import { KoalaAvatar } from "@/components/ui/KoalaAvatar";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-koa-canvas px-6 text-center">
      <KoalaAvatar size={140} />
      <p className="mt-6 font-display text-6xl font-semibold text-koa-green">404</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-koa-text">
        Koalanya ketiduran di sini
      </h1>
      <p className="mt-2 max-w-sm text-sm text-koa-muted">
        Halaman yang kamu cari tidak ada atau sudah dipindahkan.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex h-11 items-center rounded-xl bg-koa-green px-5 text-sm font-bold text-white hover:bg-koa-green-dark"
      >
        Kembali ke Beranda
      </Link>
    </main>
  );
}

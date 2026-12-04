import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { KoaToastProvider } from "@/components/ui/KoaToast";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "KoaLearn — Platform Belajar Mandiri Mahasiswa",
  description:
    "Simpan materi kuliah, latihan kuis & flashcard, catat jadwal UTS/UAS, dan jaga streak belajarmu di satu tempat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="min-h-screen bg-koa-canvas text-koa-text antialiased">
        <KoaToastProvider>{children}</KoaToastProvider>
      </body>
    </html>
  );
}

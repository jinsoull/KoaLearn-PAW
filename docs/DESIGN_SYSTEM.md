# KoaLearn Design System

## Warna
Sumber: `frontend/src/app/globals.css`. Dipakai lewat kelas Tailwind, misalnya `bg-koa-green`.

| Token | Hex | Kegunaan |
|---|---|---|
| `koa-canvas` | `#f4f7f2` | Latar halaman |
| `koa-card` | `#ffffff` | Latar kartu |
| `koa-panel` | `#edf4ec` | Panel sekunder |
| `koa-wood` | `#5a3e2e` | Sidebar, aksen coklat |
| `koa-wood-active` | `#7c5740` | Menu aktif, tombol coklat |
| `koa-wood-text` | `#efe3d6` | Teks di atas coklat |
| `koa-green` | `#2e8555` | Aksi utama |
| `koa-green-dark` | `#1e623d` | Hover & teks hijau |
| `koa-green-focus` | `#389b63` | Border fokus |
| `koa-chip` | `#e0f4e8` | Chip / tombol lembut |
| `koa-honey` | `#ffe382` | Highlight streak |
| `koa-wood-pin` | `#fff1d6` | Badge krem |
| `koa-wood-tan` | `#b87b3b` | Aksen tan |
| `koa-text` | `#2c231d` | Teks utama |
| `koa-muted` | `#647068` | Teks sekunder |
| `koa-border` | `#dce6dc` | Garis tepi |
| `koa-error-bg` | `#ffe8e4` | Latar error |
| `koa-error-text` | `#d6453d` | Teks error |

## Tipografi
- Judul: **Fredoka** (`font-display`), bobot 600.
- Isi: **Nunito**, bobot 400 / 600 / 700.
- Judul halaman 28px, judul kartu 17-18px, isi 13-15px, keterangan 11-12px.

## Bentuk
- Kartu: radius 20px, border `koa-border`, bayangan tipis.
- Tombol dan input: `rounded-xl`. Chip: `rounded-full`.

## Komponen
| Komponen | Fungsi | Opsi |
|---|---|---|
| `KoaAppShell` | Layout sidebar + konten | `streakCount`, `rightPanel`, `cornerKoala` |
| `KoaCard` | Kartu | `variant`: default, panel, wood, green; `padded`, `watermark` |
| `KoaButton` | Tombol | `variant`: primary, brown, mint, outline, danger; `isLoading`, `fullWidth` |
| `KoaInput` | Input berlabel | `error`, `helperText` |
| `KoaBadge` | Label kecil | `variant`: green, honey, wood, danger, muted |
| `KoaModal` | Dialog | `open`, `title`, `subtitle`, `onClose`, `maxWidthClass` |
| `KoalaAvatar` | Avatar koala | `outfit`, `border`, `anim`, `size` |

Komponen dari branch `feat/ui-404-toast-skeleton`: `KoaToast`, `KoaSkeleton`, `KoaEmptyState`.

## Responsif
- Acuan mobile: lebar **390px**, tanpa scroll horizontal.
- Breakpoint Tailwind: `sm` 640px, `md` 768px, `lg` 1024px (sidebar muncul), `xl` 1280px (panel kanan).
- Mulai dari 1 kolom, tambah kolom di breakpoint lebih besar.
- Modal dibatasi setinggi layar dan bisa di-scroll.

## Gerak
- Flashcard: flip 3D 0,5 detik (`.koa-flip`), dimatikan jika `prefers-reduced-motion`.

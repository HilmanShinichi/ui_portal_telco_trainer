# Portal Telco Self-Care

Implementasi aplikasi dari roadmap bootcamp frontend (`roadmap.html`): React + Vite + TypeScript + Tailwind CSS + Redux Toolkit & RTK Query + React Hook Form + Zod + Recharts, disusun dengan Atomic Design dan struktur folder modular per fitur.

Nilai dummy (paket, dashboard multi-MSISDN, dompet, voucher, profil, kuota keluarga, beli kartu) **diambil dari API backend NestJS modular** di repo sebelah `../be_portal_telco_trainer` dengan prefix `api/v1/{controller}`.

## Menjalankan

Backend (terminal 1):

```bash
cd ../be_portal_telco_trainer
npm install
npm run start:dev    # http://localhost:3000/api/v1
```

Frontend (terminal 2):

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + build production
npm run lint
```

Vite dev server mem-proxy `/api` ke `http://localhost:3000` (lihat `vite.config.ts`), dan `VITE_API_BASE_URL` default `/api/v1`. Keduanya bisa diubah lewat `.env` (lihat `.env.example`).

## API yang dipakai

| Modul frontend | Endpoint backend (`/api/v1/...`) |
| --- | --- |
| Auth (register, OTP, login password/OTP, logout) | `POST /auth/register`, `/auth/otp/request`, `/auth/verify-otp`, `/auth/login`, `/auth/logout` |
| Dashboard | `GET /dashboard/msisdn`, `GET /dashboard/usage?msisdn=...` |
| Paket | `GET /packages`, `PATCH /packages/:id/favorite` |
| Dompet | `GET /wallet/balance`, `GET /wallet/transactions`, `POST /wallet/payments` |
| Voucher | `POST /vouchers/redeem` |
| Profil & kuota keluarga | `GET/PATCH /profile`, `GET /profile/family`, `PATCH /profile/family/:id` |
| Beli kartu | `GET /sim/numbers`, `POST /sim/orders`, `GET /sim/orders/:id/tracking`, `POST /sim/orders/:id/activate` |

Data dummy disimpan in-memory di backend, jadi restart backend akan mereset data ke kondisi awal.

Semua response backend memakai envelope `{ status: "successfully", message: "...", data: ... }` (error: `{ status: "failed", message: "...", data: null }`). `src/app/baseApi.ts` membuka field `data` otomatis sehingga tipe di tiap `features/*/api` tetap memakai payload asli, sekaligus mengirim header `Accept-Language` sesuai bahasa aktif.

## Bahasa (i18n)

UI mendukung dua bahasa: **Indonesia (`id`, default)** dan **Inggris (`en`)** memakai `i18next` + `react-i18next`.

- Resource terpusat di `src/i18n/locales/id.ts` dan `src/i18n/locales/en.ts`; bentuk `en` dicek terhadap `id` lewat `satisfies TranslationShape<typeof id>`.
- Tombol pengalih bahasa (`LanguageSwitcher`, `ID`/`EN`) tersedia di Navbar, halaman auth, landing, dan layout checkout. Pilihan disimpan di `localStorage` key `telco.language` (non-sensitif) dan `<html lang>` ikut diperbarui.
- Semua teks UI, aria-label, placeholder, dan pesan validasi Zod memakai key translation. Pesan error validasi disimpan sebagai key (mis. `validation.msisdn`) lalu diterjemahkan di `FormField` sehingga ikut berubah saat bahasa diganti.
- Saat bahasa diganti, cache RTK Query di-reset agar data & pesan dari backend dimuat ulang dengan `Accept-Language` terbaru. Format tanggal mengikuti locale (`id-ID` / `en-US`), sedangkan format Rupiah tetap `Rp 125.000`.
- Password, OTP, NIK/KK, dan data sensitif lain tetap tidak pernah masuk ke `localStorage`/`sessionStorage`/Redux Persist — hanya preferensi bahasa yang disimpan.

Data demo:

- Login password: nomor `081234567890`, password minimal 8 karakter (mis. `Telco!2026`).
- Login/verifikasi OTP: kode `123456`.
- Voucher: `TELCO2026EXTRA` (sukses), `EXPIRED2026` (contoh error).
- Aktivasi kartu: NIK & KK 16 digit angka apa pun.

Sesi hanya tersimpan di memori Redux (tidak di localStorage), jadi refresh halaman akan meminta login ulang. Backend juga menyetel cookie sesi `HttpOnly`.

## Struktur folder

```
src/
├─ app/                  store.ts, hooks.ts, baseApi.ts (RTK Query → /api/v1)
├─ components/
│  ├─ atoms/             Button, Input, Label, Badge, Spinner, Icon, SkeletonBar
│  ├─ molecules/         FormField, OtpInputGroup, StatCard, SearchBar, Modal, LanguageSwitcher
│  ├─ organisms/         Navbar, Sidebar, ConfirmDialog, DataTable, SimOrderStepper
│  └─ templates/         AuthLayout, DashboardLayout, CheckoutWizardLayout
├─ i18n/                 index.ts (init + setLanguage), types.ts, locales/{id,en}.ts
├─ features/
│  ├─ auth/              Register, Login & OTP (api, slice, schema, components)
│  ├─ dashboard/         Grafik pemakaian & multi-MSISDN
│  ├─ packages/          Katalog, compare slice, optimistic favorite
│  ├─ wallet/            Dompet pulsa, checkout QRIS/VA/CC, riwayat
│  ├─ voucher/           Redeem voucher
│  ├─ profile/           Profil pelanggan & kuota keluarga
│  └─ sim-purchase/      Wizard beli kartu 6 tahap (fisik/eSIM, resi, NIK)
├─ pages/                Landing, Register, Login, Dashboard, PackageCatalog,
│                        Wallet, RedeemVoucher, Profile, BuySimWizard, NotFound
├─ routes/               AppRouter.tsx, ProtectedRoute.tsx
├─ utils/                cn, format, apiError
├─ constants/            routes, navigation
└─ main.tsx
```

## Pemetaan ke roadmap

- **Alur publik**: `/` (Landing) → `/register` → `/login` (layout `AuthLayout`). Landing mengikuti desain Stitch responsif mobile/desktop: navigasi pill mengambang + drawer mobile, hero gradien merah dengan preview dashboard, showcase 3 paket (data dari API), daftar fitur, visual kuota keluarga, alur beli SIM 6 langkah, band keamanan, dan CTA akhir.
- **Route terproteksi** (`ProtectedRoute` + `DashboardLayout`): `/dashboard`, `/packages`, `/wallet`, `/voucher`, `/profile`, dan `/buy-sim` (layout `CheckoutWizardLayout`).
- **Server state** via RTK Query (`baseApi` + `injectEndpoints`, `tagTypes` dan `invalidatesTags`); **client state** via slice Redux (`authSlice`, `compareSlice`, `orderDraftSlice`).
- **Optimistic update** pada toggle favorit paket (`onQueryStarted` + `patch.undo()` saat gagal).
- **Data sensitif** (password, OTP, CVV, NIK/KK) hanya berada di memori React Hook Form dan tidak ditulis ke Redux/storage.
- **Loading / empty / error state** tersedia di tiap section data (skeleton, pesan kosong, tombol coba lagi).

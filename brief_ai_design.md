# Desain Implementasi Brief AI dengan Gemini

Sesuai permintaanmu, alur pembuatan brief diubah agar pengguna dapat melakukan **Preview Hasil AI** sebelum benar-benar menyimpan datanya ke Supabase. Berikut adalah rancangan arsitektur dan alurnya.

---

## 1. Alur Lengkap (User Flow)

```mermaid
sequenceDiagram
    participant User
    participant UI as Create Brief UI
    participant API as /api/ai/enhance-brief
    participant Gemini as Google Gemini
    participant DB as Supabase DB

    User->>UI: Isi form (judul, deskripsi, budget, dll)
    User->>UI: Klik "Enhance dengan AI"
    UI->>API: POST data form mentah (Request)
    API->>Gemini: Kirim Prompt (Context + Input)
    Gemini-->>API: Response JSON (Enhanced Deskripsi, Keywords)
    API-->>UI: Response API
    UI->>User: Tampilkan Preview Hasil AI
    User->>UI: Review & Edit (Bila perlu)
    User->>UI: Klik "Simpan & Cari Designer"
    UI->>DB: INSERT INTO briefs (Dapatkan briefId)
    DB-->>UI: briefId
    UI->>User: Redirect ke /recommendation?briefId=xxx
```

---

## 2. Struktur Tabel `briefs`
Tabel ini telah diperbarui via `migration.sql` sebelumnya, strukturnya menjadi:

| Kolom | Tipe Data | Deskripsi |
|-------|-----------|-----------|
| `id` | UUID (PK) | ID Brief unik |
| `client_id` | UUID (FK) | User ID klien yang membuat brief |
| `title` | TEXT | Judul singkat proyek |
| `description` | TEXT | Deskripsi awal dari klien |
| `budget` | NUMERIC | Anggaran klien |
| `timeline` | TEXT | Kapan proyek harus selesai |
| `category` | TEXT | Kategori utama (misal: "Desain Grafis") |
| `style_preference` | TEXT | Referensi visual/gaya |
| `status` | TEXT | `open` \| `matched` \| `in_progress` |
| `ai_enhanced_description` | TEXT | **[Hasil Gemini]** Deskripsi detail yang telah disempurnakan |
| `ai_keywords` | TEXT[] | **[Hasil Gemini]** Kata kunci pencarian designer |
| `ai_suggested_skills` | TEXT[] | **[Hasil Gemini]** Skill spesifik yang dibutuhkan |
| `ai_complexity` | TEXT | **[Hasil Gemini]** "low", "medium", atau "high" |
| `created_at` | TIMESTAMP | Tanggal dibuat |

---

## 3. Endpoint API
**Route:** `POST /api/ai/enhance-brief`

Endpoint ini tidak melakukan operasi database. Ia kemata-mata berfungsi sebagai jembatan (proxy) aman antara Frontend dan Google Gemini API (menyembunyikan `GEMINI_API_KEY` dari sisi klien).

---

## 4. Struktur Request & Response API

### Request Body (dari Frontend ke API)
```json
{
  "title": "Desain UI App Fintech",
  "description": "Butuh desain aplikasi mobile untuk pinjaman online yang clean dan modern.",
  "category": "UI/UX Design",
  "budget": 5000000,
  "timeline": "2 Minggu",
  "style_preference": "Minimalist, Apple-like"
}
```

### Response Body (dari API ke Frontend)
```json
{
  "success": true,
  "data": {
    "enhanced_description": "Proyek ini bertujuan merancang antarmuka pengguna (UI) untuk aplikasi mobile Financial Technology (Fintech) berfokus pada layanan pinjaman online. Desain harus mengedepankan fungsionalitas, kemudahan navigasi, serta estetika yang bersih (clean) dan modern menyerupai standar desain Apple (iOS guidelines). Prioritas utama adalah menciptakan pengalaman pengguna (UX) yang membangun kepercayaan, aman, dan intuitif bagi pengguna pemula maupun berpengalaman.",
    "keywords": ["Fintech", "Mobile App", "iOS Guidelines", "Clean UI", "Trustworthy UX"],
    "suggested_skills": ["Figma", "UI/UX Design", "Prototyping", "Mobile Design", "Fintech UX"],
    "complexity": "medium"
  }
}
```

---

## 5. System Prompt Gemini

Prompt ini dirancang menggunakan teknik *Few-Shot* atau instruksi eksplisit agar Gemini selalu mengembalikan output dalam format JSON murni, tanpa markdown ````json`.

```text
Anda adalah AI Project Manager dan Technical Architect di platform freelance "Artispace".
Tugas Anda adalah menganalisis permintaan proyek klien (brief) yang singkat/kasar, lalu mengembangkannya menjadi spesifikasi proyek yang sangat profesional, detail, dan terstruktur.

Berikut adalah data brief awal klien:
- Judul: {title}
- Deskripsi: {description}
- Kategori: {category}
- Budget: Rp {budget}
- Timeline: {timeline}
- Gaya Visual: {style_preference}

Instruksi:
1. "enhanced_description": Tulis ulang deskripsi tersebut menjadi 1-2 paragraf profesional yang menjelaskan tujuan proyek, ruang lingkup teknis, dan nuansa desain yang diinginkan.
2. "keywords": Berikan maksimal 5 kata kunci singkat yang mendeskripsikan tipe proyek atau industri.
3. "suggested_skills": Berikan maksimal 5 skill spesifik yang harus dimiliki desainer (contoh: Figma, Blender, Logo Design).
4. "complexity": Evaluasi kompleksitas proyek: "low", "medium", atau "high" berdasarkan budget, timeline, dan deskripsi.

PENTING: Output Anda HARUS berupa JSON murni yang valid tanpa ada tambahan teks apapun dan tanpa blok kode (tanpa awalan ```json). Gunakan struktur berikut:
{
  "enhanced_description": "...",
  "keywords": ["...", "..."],
  "suggested_skills": ["...", "..."],
  "complexity": "..."
}
```

---

## Catatan Implementasi Teknis Frontend
Di `app/create-brief/page.tsx`:
1. Saat user mengisi form, kita akan menampilkan tombol **"Enhance dengan AI"**.
2. Begitu diklik, form akan me-load skeleton/spinner, mengirim request ke `/api/ai/enhance-brief`.
3. Hasil response JSON akan di-*set* ke dalam _state_ `enhancedBrief`.
4. UI menampilkan area Preview (Teks bisa diedit lagi oleh user jika Gemini kurang pas).
5. Tombol submit utama **"Simpan & Cari Designer"** muncul.
6. Saat diklik, data asli + data *enhanced* di-INSERT ke Supabase tabel `briefs`, dan di-redirect ke `/recommendation?briefId=ID_YANG_BARU_DI_INSERT`.

> [!IMPORTANT]
> Harap *review* desain AI ini. Jika alur, prompt, dan struktur response sudah sesuai ekspektasimu, berikan persetujuan agar saya bisa langsung menulis kode untuk `route.ts` dan merombak halaman `Create Brief`!

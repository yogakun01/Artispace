# Artispace

**Artispace** adalah platform digital berbasis web yang membantu **client menemukan designer yang sesuai dengan kebutuhan proyek mereka**. Artispace memanfaatkan teknologi **Artificial Intelligence (AI)** untuk memberikan rekomendasi designer berdasarkan brief, kebutuhan, kategori, gaya desain, serta keahlian yang dibutuhkan.

Platform ini dirancang untuk menyederhanakan proses pencarian designer, komunikasi proyek, pengelolaan portfolio, hingga kolaborasi antara client dan designer dalam satu tempat.

---

## 🚀 Features

### 👤 Authentication

* Register akun
* Login
* Logout
* Role-based user
* Client
* Designer

### 🧑‍💼 Client

Client dapat:

* Membuat project brief
* Menentukan kategori desain
* Menjelaskan kebutuhan project
* Menentukan budget
* Menentukan deadline
* Mendapatkan rekomendasi designer
* Melihat profile designer
* Melihat portfolio designer
* Memilih designer
* Membuat dan mengelola project
* Berkomunikasi dengan designer
* Mengelola project workspace

### 🎨 Designer

Designer dapat:

* Membuat dan mengelola profile
* Menambahkan keahlian
* Menentukan kategori desain
* Mengunggah portfolio
* Melihat project yang tersedia
* Menerima project
* Mengelola project
* Berkomunikasi dengan client

### 🤖 AI Designer Recommendation

Salah satu fitur utama Artispace adalah sistem rekomendasi designer.

AI menganalisis beberapa parameter seperti:

* Kategori project
* Skill yang dibutuhkan
* Gaya desain
* Budget
* Pengalaman designer
* Portfolio
* Preferensi client

Kemudian sistem memberikan daftar designer yang paling relevan dengan kebutuhan project.

### 💬 Messaging

Sistem komunikasi antara client dan designer untuk:

* Diskusi project
* Mengirim pesan
* Membahas revisi
* Menyampaikan kebutuhan desain

### 📁 Portfolio Management

Designer dapat:

* Menambahkan karya
* Mengedit karya
* Menghapus karya
* Menampilkan deskripsi karya
* Menampilkan kategori dan skill yang digunakan

### 📊 Project Workspace

Workspace digunakan sebagai tempat client dan designer mengelola project secara terpusat.

Informasi yang dapat dikelola meliputi:

* Project brief
* Status project
* Deadline
* Budget
* Designer
* Client
* Komunikasi
* Progress project

---

## 🖥️ Main Pages

Artispace memiliki beberapa halaman utama:

```text
/
├── Landing Page
├── Login
├── Register
│
├── Client
│   ├── Dashboard
│   ├── Create Brief
│   ├── AI Designer Recommendation
│   ├── Designer Profile
│   ├── Project Workspace
│   ├── Messages
│   └── Settings
│
└── Designer
    ├── Dashboard
    ├── Profile
    ├── Portfolio Management
    ├── Project Workspace
    ├── Messages
    └── Settings
```

---

## 🛠️ Tech Stack

### Frontend

* **Next.js**
* **React**
* **TypeScript**
* **Tailwind CSS**

### Backend & Database

* **Supabase**
* **PostgreSQL**
* **Supabase Authentication**
* **Supabase Storage**

### AI

AI Recommendation System digunakan untuk melakukan pencocokan antara kebutuhan client dengan kemampuan designer.

Contoh parameter:

```text
Project Brief
      ↓
Project Category
      ↓
Required Skills
      ↓
Design Style
      ↓
Budget
      ↓
Designer Database
      ↓
AI Matching
      ↓
Recommended Designers
```

### Development Tools

* Git
* GitHub
* Visual Studio Code
* Figma
* npm

---

## 🏗️ Architecture

Secara umum, arsitektur Artispace:

```text
┌─────────────────────────┐
│       Client / User     │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│      Next.js Frontend   │
│     React + Tailwind    │
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│      Application Logic  │
│       API / Services    │
└────────────┬────────────┘
             │
       ┌─────┴─────┐
       ▼           ▼
┌────────────┐ ┌──────────────┐
│  Supabase  │ │ AI Matching  │
│ PostgreSQL │ │    System    │
└────────────┘ └──────────────┘
```

---

## 🗄️ Database

Database Artispace menggunakan PostgreSQL melalui Supabase.

Struktur utama database:

```text
Users
 │
 ├── Client
 │    └── Briefs
 │          └── Projects
 │
 └── Designer
      ├── Portfolio
      └── Projects

Briefs
  │
  ▼
AI Recommendation
  │
  ▼
Designer Matching
```

### Main Tables

#### Users

Menyimpan informasi pengguna.

```text
id
name
email
role
profile
created_at
```

#### Designers

Menyimpan informasi designer.

```text
id
user_id
bio
skills
category
experience
rating
availability
```

#### Briefs

Menyimpan kebutuhan project dari client.

```text
id
client_id
title
description
category
required_skills
budget
deadline
created_at
```

#### Portfolio

Menyimpan karya designer.

```text
id
designer_id
title
description
image_url
category
skills
created_at
```

#### Projects

Menyimpan project yang telah dibuat atau disepakati.

```text
id
client_id
designer_id
brief_id
title
status
budget
deadline
created_at
```

---

## 📂 Project Structure

Contoh struktur project:

```text
artispace/
│
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   │
│   ├── client/
│   │   ├── dashboard/
│   │   ├── brief/
│   │   ├── designers/
│   │   ├── projects/
│   │   ├── messages/
│   │   └── settings/
│   │
│   ├── designer/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── portfolio/
│   │   ├── projects/
│   │   ├── messages/
│   │   └── settings/
│   │
│   ├── page.tsx
│   └── layout.tsx
│
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   └── templates/
│
├── lib/
│   ├── supabase.ts
│   ├── api.ts
│   └── utils.ts
│
├── types/
│
├── public/
│
├── .env.local
├── package.json
├── tailwind.config.ts
└── README.md
```

Artispace menggunakan pendekatan **Atomic Design** untuk membantu menjaga komponen UI agar reusable dan mudah dikembangkan.

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/USERNAME/artispace.git
```

Masuk ke directory:

```bash
cd artispace
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Buat file:

```text
.env.local
```

Kemudian tambahkan konfigurasi Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Jangan memasukkan credential asli ke dalam repository.

### 4. Jalankan Development Server

```bash
npm run dev
```

Buka browser:

```text
http://localhost:3000
```

---

## 🔐 Environment Variables

Environment variable yang diperlukan:

| Variable                        | Description                   |
| ------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL project Supabase          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anonymous key Supabase |

Jika AI menggunakan API eksternal, tambahkan API key sesuai provider AI yang digunakan.

---

## 🔄 User Flow

### Client Flow

```text
Register / Login
       ↓
Client Dashboard
       ↓
Create Project Brief
       ↓
Input Project Requirements
       ↓
AI Designer Recommendation
       ↓
View Designer Profile
       ↓
Select Designer
       ↓
Create Project
       ↓
Project Workspace
       ↓
Messaging & Collaboration
       ↓
Project Completed
```

### Designer Flow

```text
Register / Login
       ↓
Designer Dashboard
       ↓
Complete Profile
       ↓
Add Skills
       ↓
Upload Portfolio
       ↓
Receive / Find Project
       ↓
View Project Brief
       ↓
Accept Project
       ↓
Project Workspace
       ↓
Collaborate With Client
       ↓
Project Completed
```

---

## 🤖 AI Matching Concept

Sistem rekomendasi dapat menggunakan scoring untuk menentukan tingkat kecocokan antara brief dengan designer.

Contoh:

```text
Skill Match       = 30%
Category Match    = 25%
Style Match       = 20%
Experience        = 10%
Portfolio         = 10%
Budget             = 5%
--------------------------------
Total             = 100%
```

Contoh hasil:

```text
Designer A
Match Score: 92%

Designer B
Match Score: 87%

Designer C
Match Score: 81%
```

Semakin tinggi skor, semakin relevan designer dengan kebutuhan project.

---

## 🎯 MVP

Versi **Minimum Viable Product (MVP)** Artispace berfokus pada fitur utama:

### Must Have

* [x] Landing Page
* [x] Authentication
* [x] Client Dashboard
* [x] Designer Dashboard
* [x] Designer Profile
* [x] Portfolio
* [x] Create Brief
* [x] Designer Recommendation
* [x] Project Management
* [x] Messaging

### Future Development

* [ ] AI recommendation yang lebih advanced
* [ ] Real-time messaging
* [ ] Notification system
* [ ] Payment integration
* [ ] Review & rating
* [ ] Contract management
* [ ] File sharing
* [ ] Project analytics
* [ ] Advanced search & filtering
* [ ] Mobile application

---

## 🔒 Security

Artispace menggunakan beberapa mekanisme keamanan:

* Supabase Authentication
* Row Level Security (RLS)
* Environment Variables
* Role-based access control
* Validasi input
* Protected routes
* Secure database policies

API key dan credential sensitif **tidak boleh di-commit ke GitHub**.

---

## 📈 Future Development

Artispace dapat dikembangkan menjadi marketplace jasa desain yang lebih lengkap dengan:

1. **AI-powered designer matching**
2. **AI-assisted project brief**
3. **AI portfolio analysis**
4. **Real-time collaboration**
5. **Online payment**
6. **Review & rating system**
7. **Designer verification**
8. **Project milestone**
9. **Analytics dashboard**
10. **Mobile application**

---

## 👨‍💻 Development

Artispace dikembangkan sebagai project berbasis teknologi informasi dengan fokus pada:

* Web Development
* Artificial Intelligence
* UI/UX Design
* Database Management
* Recommendation System
* Digital Marketplace

---

## 📄 License

Project ini dibuat untuk kebutuhan pembelajaran dan pengembangan produk.

© 2026 Artispace. All Rights Reserved.


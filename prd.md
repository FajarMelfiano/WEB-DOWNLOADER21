Product Requirements Document (PRD): Nexura Scrape-AI
1. Ringkasan Proyek
Nexura Scrape-AI adalah platform intelijen data berbasis web yang memungkinkan pengguna untuk melakukan scraping situs web secara dinamis menggunakan Firecrawl, kemudian memproses data tersebut melalui Model Context Protocol (MCP) untuk memberikan pemahaman konteks yang mendalam sebelum ditampilkan dalam antarmuka yang sangat interaktif dan teranimasi.

2. Tujuan Utama
Efisiensi Scraping: Mengubah URL mentah menjadi data terstruktur (JSON/Markdown) secara instan menggunakan Firecrawl.

Kecerdasan Konteks: Menggunakan MCP untuk memastikan AI memahami struktur data yang di-scrape dalam konteks proyek yang lebih besar.

Pengalaman Pengguna (UX) Premium: Menyediakan UI yang responsif dengan animasi mikro yang memberikan umpan balik visual instan kepada pengguna.

3. Spesifikasi Teknis (Tech Stack)
Frontend: Next.js 14 (App Router), Tailwind CSS.

Animasi: Framer Motion & GSAP (untuk transisi antar halaman dan interaksi state).

Scraping: Firecrawl SDK (Cloud/Self-hosted).

Context Layer: MCP (Model Context Protocol) Implementation untuk integrasi LLM.

Backend: Node.js/TypeScript (sesuai dengan keahlian MERN kamu) atau Rust (untuk performa tinggi pada pemrosesan data).

Database: PostgreSQL dengan Prisma ORM untuk menyimpan hasil scraping.

4. Fitur Utama (Functional Requirements)
4.1. Dashboard Scraping Interaktif
Input URL: Kolom input dengan validasi otomatis dan auto-suggest.

Live Preview: Tampilan real-time saat Firecrawl sedang menelusuri halaman (menggunakan WebSockets).

Mode Scraping: Pilihan antara "Single Page" atau "Deep Crawl" (Map).

4.2. Integrasi MCP Context
Context Management: Kemampuan untuk melampirkan hasil scrape ke dalam "Context Bucket" yang dikelola oleh protokol MCP.

Semantic Mapping: Secara otomatis mengkategorikan data hasil scraping berdasarkan konteks (misalnya: Harga, Berita, Spesifikasi Teknis).

4.3. Visualisasi Data & Ekspor
Data Grid: Tabel interaktif yang bisa di-filter, di-sort, dan di-search.

Code Export: Opsi untuk mengekspor data ke format JSON, CSV, atau langsung ke file Markdown untuk dokumentasi teknis.

5. Antarmuka & Animasi (UI/UX)
Mengingat preferensi kamu terhadap desain modern dan interaktif:

Glassmorphism Effects: Menggunakan latar belakang transparan dengan filter blur pada kartu-kartu dashboard.

Layout Transitions: Halaman tidak akan melakukan refresh keras; sebagai gantinya, komponen akan bergeser dan memudar menggunakan Framer Motion.

State-Based Animations:

Saat menekan tombol "Scrape", tombol akan berubah menjadi loading bar yang terisi sesuai progress Firecrawl.

Data yang baru masuk ke tabel akan muncul dengan efek staggered fade-in.

Dark Mode Native: Tema gelap yang dioptimalkan (mirip dengan setup Arch/Hyprland kamu) dengan aksen warna neon yang halus.

6. Alur Kerja (User Flow)
Input: Pengguna memasukkan URL target ke dalam bilah pencarian utama yang terletak di tengah layar.

Processing: Saat diproses, sistem memicu API Firecrawl. Animasi background menunjukkan aliran data yang masuk.

Contextualization: MCP mengambil hasil mentah dan melakukan mapping struktur.

Presentation: Hasil muncul dalam bentuk kartu interaktif yang bisa diklik untuk melihat detail lebih lanjut.

7. Pengujian (Testing)
Scraping Test: Menggunakan unit test untuk memastikan Firecrawl dapat menangani situs dengan proteksi bot atau JavaScript yang berat.

UI Test: Memastikan animasi berjalan lancar pada 60 FPS tanpa terjadi jank pada browser seluler maupun desktop.

PRD ini dirancang untuk menjadi panduan awal dalam membangun aplikasi. Jika kamu ingin mulai mengimplementasikan bagian tertentu, misalnya konfigurasi Firecrawl pada backend TypeScript atau setup Framer Motion pada Next.js, beri tahu saya agar kita bisa masuk ke detail kodenya.

# Desain Arsitektur Sistem Perdagangan Real-time Multi-Aset

Dokumen ini menguraikan desain arsitektur dan struktur file untuk sistem intelijen perdagangan multi-aset real-time yang akan dibangun dari awal menggunakan Node.js dan dioperasikan di lingkungan Termux. Desain ini menekankan modularitas, skalabilitas, dan kesiapan produksi.

## 1. Arsitektur Sistem Keseluruhan

Sistem ini dirancang dengan pendekatan modular, memisahkan tanggung jawab ke dalam komponen-komponen yang berbeda untuk memastikan kebersihan kode, kemudahan pemeliharaan, dan skalabilitas. Komponen-komponen utama meliputi:

- **Lapisan Data (Data Layer):** Bertanggung jawab untuk mengambil data pasar dari berbagai sumber, menormalisasinya, dan menyediakannya dalam format yang konsisten untuk komponen lain.
- **Mesin Indikator (Indicator Engine):** Mengimplementasikan indikator teknis dari awal, memastikan perhitungan yang akurat dan dapat digunakan kembali.
- **Mesin Sinyal (Signal Engine):** Menganalisis output dari mesin indikator untuk menghasilkan sinyal perdagangan (BUY/SELL/HOLD) dengan skor kepercayaan.
- **Siklus Hidup Sistem (System Lifecycle):** Mengelola status operasional sistem (INIT, WARMUP, ACTIVE) dan transisi di antaranya.
- **Mesin Real-time (Real-time Engine):** Menangani pengambilan data pasar secara real-time, menggunakan WebSocket untuk kripto dan polling efisien untuk saham/forex.
- **Antarmuka Pengguna Terminal (Terminal UI):** Menyediakan dasbor berbasis CLI yang bersih untuk menampilkan informasi pasar, indikator, dan sinyal secara real-time.
- **Penanganan Kesalahan (Error Handling):** Mekanisme yang kuat untuk mengelola kesalahan, seperti data yang hilang, perhitungan yang tidak valid, dan kegagalan API.
- **Kinerja (Performance):** Desain yang berfokus pada efisiensi memori dan menghindari perhitungan yang berlebihan.

Berikut adalah diagram arsitektur tingkat tinggi:

```mermaid
graph TD
    A[Sumber Data Pasar] --> B(Lapisan Data)
    B --> C(Mesin Indikator)
    C --> D(Mesin Sinyal)
    D --> E(Mesin Real-time)
    E --> F(Antarmuka Pengguna Terminal)
    E --> G(Siklus Hidup Sistem)
    G --> E
    subgraph Penanganan Kesalahan
        B -- Error --> H(Log Kesalahan)
        C -- Error --> H
        D -- Error --> H
        E -- Error --> H
    end
    subgraph Kinerja
        B -- Optimasi --> I(Manajemen Memori)
        C -- Optimasi --> I
        D -- Optimasi --> I
        E -- Optimasi --> I
    end
```

## 2. Komponen Sistem Rinci

### 2.1. Lapisan Data (Data Layer)

**Tujuan:** Mengambil data OHLCV (Open, High, Low, Close, Volume) dari berbagai sumber, menormalisasikannya ke format yang seragam, dan mendukung berbagai kerangka waktu.

**Fungsionalitas:**
- **Pengambilan Data:** Menggunakan CCXT untuk kripto (BTC/USDT, ETH/USDT) dan `yahoo-finance2` untuk saham (AAPL). Untuk Forex (EUR/USD), akan dipertimbangkan pustaka atau API yang sesuai.
- **Normalisasi:** Data OHLCV dinormalisasi ke format standar (objek dengan `timestamp`, `open`, `high`, `low`, `close`, `volume`) langsung oleh `dataFetcher` setelah pengambilan.
- **Dukungan Kerangka Waktu:** Mampu mengambil dan mengelola data untuk kerangka waktu 1m, 5m, dan 15m.
- **Pemuatan Awal:** Memuat setidaknya 100-200 lilin OHLCV pada saat startup untuk setiap aset dan kerangka waktu yang dikonfigurasi.
- **Pembaruan Data:** Menyediakan mekanisme untuk memperbarui data lilin secara efisien tanpa memuat ulang seluruh riwayat.

### 2.2. Mesin Indikator (Indicator Engine)

**Tujuan:** Mengimplementasikan indikator teknis dari awal, memastikan perhitungan yang benar secara matematis dan dapat digunakan kembali.

**Fungsionalitas:**
- **RSI (Relative Strength Index):** Perhitungan 14 periode dengan penghalusan yang benar.
- **EMA (Exponential Moving Average):** Perhitungan untuk periode 9 dan 21.
- **MACD (Moving Average Convergence Divergence):** Perhitungan untuk periode 12, 26, dan 9.
- **Analisis Volume:** Menganalisis pola volume untuk mengidentifikasi lonjakan atau tren.
- **Modularitas:** Setiap indikator adalah modul independen yang dapat diimpor dan digunakan secara terpisah.
- **Akurasi:** Perhitungan matematis yang ketat untuk setiap indikator.

### 2.3. Mesin Sinyal (Signal Engine)

**Tujuan:** Menganalisis output dari mesin indikator untuk menghasilkan sinyal perdagangan (BUY/SELL/HOLD) dengan skor kepercayaan.

**Fungsionalitas:**
- **Sistem Penilaian:** Menerapkan sistem penilaian berbasis aturan untuk menggabungkan sinyal dari berbagai indikator.
    - Contoh Logika:
        - RSI < 30 → sinyal bullish
        - Crossover EMA → konfirmasi tren
        - Crossover MACD → momentum
        - Lonjakan Volume → kekuatan
- **Output Sinyal:** Menghasilkan sinyal `BUY`, `SELL`, atau `HOLD`.
- **Skor Kepercayaan:** Menghitung skor kepercayaan (0-100%) untuk setiap sinyal.
- **Penghindaran Kebisingan:**
    - Hanya memicu sinyal ketika ada perubahan sinyal yang signifikan.
    - Menerapkan periode cooldown per aset untuk mencegah sinyal yang terlalu sering.

### 2.4. Siklus Hidup Sistem (System Lifecycle)

**Tujuan:** Mengelola status operasional sistem dan transisi di antaranya.

**Status:**
- **INIT:** Status awal saat sistem dimulai. Menginisialisasi semua komponen dan konfigurasi.
- **WARMUP:** Mengumpulkan data awal yang cukup (misalnya, 100-200 lilin) sebelum mulai menghasilkan sinyal. **Tidak ada sinyal yang dihasilkan selama status ini.**
- **ACTIVE:** Sistem beroperasi penuh, mengambil data real-time, menghitung indikator, dan menghasilkan sinyal.

### 2.5. Mesin Real-time (Real-time Engine)

**Tujuan:** Mengelola pengambilan data pasar secara real-time dan pembaruan data yang efisien.

**Fungsionalitas:**
- **WebSocket untuk Kripto:** Menggunakan koneksi WebSocket untuk BTC/USDT dan ETH/USDT untuk pembaruan data OHLCV secara instan.
- **Polling Efisien:** Menggunakan polling yang dioptimalkan untuk saham (AAPL) dan forex (EUR/USD) untuk meminimalkan permintaan API dan tetap mendapatkan data terbaru.
- **Pembaruan Data Inkremental:** Memperbarui data OHLCV yang ada tanpa perlu menghitung ulang seluruh riwayat data untuk setiap pembaruan.

### 2.6. Antarmuka Pengguna Terminal (Terminal UI)

**Tujuan:** Menyediakan dasbor berbasis CLI yang bersih dan informatif.

**Fungsionalitas:**
- Menampilkan informasi real-time untuk setiap aset:
    - Harga terkini
    - Nilai indikator (RSI, EMA, MACD)
    - Tren (misalnya, Sideways, Up, Down)
    - Sinyal perdagangan (BUY/SELL/HOLD) dengan skor kepercayaan
- Menampilkan status sistem (INIT, WARMUP, ACTIVE).
- Menampilkan sentimen pasar (misalnya, Neutral, Bullish, Bearish) berdasarkan agregasi sinyal.

### 2.7. Penanganan Kesalahan (Error Handling)

**Tujuan:** Memastikan ketahanan sistem terhadap kesalahan dan kegagalan.

**Fungsionalitas:**
- **Data Hilang:** Mengelola skenario di mana data OHLCV hilang atau tidak lengkap, mungkin dengan menggunakan data sebelumnya atau melewatkan perhitungan untuk periode tersebut.
- **Perhitungan Tidak Valid:** Mencegah perhitungan indikator yang tidak valid (misalnya, pembagian dengan nol) dan mencatat kesalahan.
- **Coba Ulang API:** Menerapkan mekanisme coba ulang dengan backoff eksponensial untuk panggilan API yang gagal.
- **Pencatatan (Logging):** Mencatat semua kesalahan, peringatan, dan informasi penting untuk debugging dan pemantauan.

### 2.8. Kinerja (Performance)

**Tujuan:** Mengoptimalkan penggunaan sumber daya dan memastikan operasi yang efisien.

**Fungsionalitas:**
- **Penggunaan Memori Efisien:** Mengelola struktur data OHLCV dan indikator untuk meminimalkan jejak memori.
- **Menghindari Perhitungan Redundan:** Menerapkan memoization atau perhitungan inkremental untuk indikator agar tidak menghitung ulang data yang sudah ada.
- **Struktur Skalabel:** Desain modular memungkinkan penambahan aset, indikator, atau strategi sinyal baru dengan dampak minimal pada sistem yang ada.

## 3. Struktur File

Struktur direktori akan diatur secara logis untuk mencerminkan modularitas sistem:

```
/src
  /data
    dataFetcher.js         # Mengambil data OHLCV dari berbagai sumber (CCXT, yahoo-finance2, dll.)
    dataStore.js           # Menyimpan dan mengelola data OHLCV yang diambil, mendukung berbagai kerangka waktu
    assetConfig.js         # Konfigurasi aset (simbol, kerangka waktu, sumber API)
  /indicators
    rsi.js                 # Implementasi indikator RSI
    ema.js                 # Implementasi indikator EMA
    macd.js                # Implementasi indikator MACD
    volumeAnalysis.js      # Implementasi analisis volume
    indicatorManager.js    # Mengelola perhitungan dan pembaruan indikator untuk semua aset
  /signals
    signalGenerator.js     # Menggabungkan indikator untuk menghasilkan sinyal BUY/SELL/HOLD
    signalCooldown.js      # Menerapkan logika cooldown untuk sinyal
    signalScoring.js       # Menghitung skor kepercayaan sinyal
  /engine
    realtimeEngine.js      # Mengelola pengambilan data real-time (WebSocket, polling)
    lifecycleManager.js    # Mengelola status sistem (INIT, WARMUP, ACTIVE)
    errorHandler.js        # Utilitas penanganan kesalahan dan pencatatan
  /utils
    logger.js              # Utilitas pencatatan kustom
    constants.js           # Konstanta sistem (misalnya, periode indikator default)
    helpers.js             # Fungsi utilitas umum
  index.js                 # Titik masuk utama aplikasi, menginisialisasi dan menjalankan sistem
  package.json             # Dependensi proyek dan skrip
  README.md                # Dokumentasi proyek
```

## 4. Cara Modul Terhubung

1.  `index.js` memulai `lifecycleManager` dan `realtimeEngine`.
2.  `lifecycleManager` mengelola transisi status sistem (INIT -> WARMUP -> ACTIVE).
3.  Selama INIT/WARMUP, `dataFetcher` digunakan untuk memuat data historis melalui `dataStore`.
4.  `realtimeEngine` secara terus-menerus mengambil data baru (melalui WebSocket atau polling) dan mengirimkannya ke `dataStore`.
5.  Setiap kali `dataStore` menerima data baru, ia memberi tahu `indicatorManager`.
6.  `indicatorManager` menghitung ulang indikator yang relevan (RSI, EMA, MACD, Volume) menggunakan modul indikator individual (`rsi.js`, `ema.js`, dll.) dan memperbarui nilai indikator.
7.  Setelah indikator diperbarui, `indicatorManager` memberi tahu `signalGenerator`.
8.  `signalGenerator` menggunakan `signalScoring` dan `signalCooldown` untuk menghasilkan sinyal perdagangan dengan skor kepercayaan.
9.  Sinyal dan data pasar terbaru kemudian dikirim ke `terminalUI` untuk ditampilkan.
10. `errorHandler` dan `logger` digunakan di seluruh sistem untuk menangani dan mencatat kesalahan atau peristiwa penting.

## 5. Praktik Terbaik untuk Skalabilitas di Masa Depan

-   **Konfigurasi Eksternal:** Pindahkan konfigurasi sensitif (kunci API, URL) ke variabel lingkungan atau file konfigurasi terpisah yang tidak dilacak oleh kontrol versi.
-   **Manajemen Status:** Pertimbangkan untuk menggunakan pustaka manajemen status yang lebih canggih (misalnya, Redux atau MobX jika diperlukan) jika kompleksitas status sistem meningkat secara signifikan.
-   **Basis Data:** Untuk data historis yang lebih besar atau persistensi jangka panjang, pertimbangkan untuk mengintegrasikan basis data (misalnya, SQLite, PostgreSQL) daripada hanya mengandalkan memori.
-   **Microservices:** Jika sistem tumbuh sangat besar, pisahkan komponen menjadi layanan mikro yang independen (misalnya, layanan data, layanan indikator, layanan sinyal) yang berkomunikasi melalui antrean pesan atau API.
-   **Pengujian Unit dan Integrasi:** Tulis pengujian ekstensif untuk setiap modul untuk memastikan kebenaran dan mencegah regresi saat menambahkan fitur baru.
-   **Pemantauan:** Integrasikan alat pemantauan (misalnya, Prometheus, Grafana) untuk melacak kinerja sistem, penggunaan sumber daya, dan kesehatan secara keseluruhan.
-   **Pemberitahuan:** Tambahkan kemampuan untuk mengirim pemberitahuan (misalnya, email, Telegram) ketika sinyal perdagangan dihasilkan atau kesalahan kritis terjadi.

Dokumen ini akan menjadi dasar untuk implementasi sistem. Langkah selanjutnya adalah mulai mengimplementasikan Lapisan Data sesuai dengan desain ini.

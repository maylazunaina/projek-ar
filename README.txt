KALA EYEWEAR - STARTER PROJECT
1. Ekstrak ZIP ini.
2. Buka folder kala-eyewear-starter melalui VS Code.
3. Jalankan menggunakan ekstensi Live Server (klik kanan index.html > Open with Live Server).
4. Buka halaman Katalog atau Virtual Try-On.
5. Klik Aktifkan Kamera dan izinkan akses kamera.
6. Pastikan internet aktif karena library MediaPipe, model, dan Google Fonts dimuat dari internet.

CATATAN:
- Kamera hanya dapat digunakan pada localhost atau HTTPS di browser modern.
- Overlay kacamata SVG pada folder assets/glasses adalah aset contoh sederhana. Ganti dengan gambar PNG transparan/SVG kacamata yang lebih realistis.
- Pengaturan scale dan yOffset tiap model berada di js/tryon.js, objek frames.
- Titik landmark dan ukuran overlay perlu diuji dan dikalibrasi pada berbagai wajah/perangkat.
- Ini adalah starter project/prototipe, belum sistem produksi.
- Jika pemuatan GPU gagal pada perangkat tertentu, ubah delegate:"GPU" menjadi delegate:"CPU" pada js/tryon.js.

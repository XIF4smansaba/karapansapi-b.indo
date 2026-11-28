import os
import random
from flask import Flask, render_template, request, jsonify

# Konfigurasi path agar berjalan mulus di VS Code (lokal) maupun Vercel
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static"),
)

# ==============================================================================
# BANK SOAL BAHASA INDONESIA KELAS 11 SEMESTER 1 (18 VARIAN SESUAI 9 TP)
# ==============================================================================
BANK_SOAL = [
    # --- TP 1: Ide Pokok & Ide Pendukung Teks Argumentasi ---
    {
        "id": 1,
        "materi": "Teks Argumentasi (Ide Pokok)",
        "pertanyaan": "Gagasan utama yang menjadi dasar pengembangan sebuah paragraf dalam teks argumentasi disebut...",
        "opsi": ["Ide pendukung", "Ide pokok", "Kalimat penjelas", "Fakta tambahan"],
        "jawaban": 1,
        "pembahasan": "Ide pokok adalah gagasan inti yang mendasari keseluruhan isi paragraf, sedangkan ide pendukung berfungsi menjelaskannya."
    },
    {
        "id": 2,
        "materi": "Teks Argumentasi (Ide Pendukung)",
        "pertanyaan": "Fungsi utama ide pendukung dalam sebuah paragraf teks argumentasi adalah...",
        "opsi": [
            "Mengganti topik utama di akhir paragraf",
            "Memperkuat dan menjelaskan ide pokok dengan data atau alasan",
            "Membuat paragraf menjadi lebih panjang tanpa fakta",
            "Menghilangkan sudut pandang penulis"
        ],
        "jawaban": 1,
        "pembahasan": "Ide pendukung memuat alasan logis, bukti, contoh, atau data untuk meyakinkan pembaca terhadap ide pokok."
    },

    # --- TP 2: Kaidah Kebahasaan Teks Argumentasi ---
    {
        "id": 3,
        "materi": "Kaidah Kebahasaan Argumentasi",
        "pertanyaan": "Konjungsi seperti 'oleh karena itu', 'sebab', dan 'akibatnya' dalam teks argumentasi termasuk jenis konjungsi...",
        "opsi": ["Temporal (waktu)", "Kausalitas (sebab-akibat)", "Pertentangan", "Pilihan"],
        "jawaban": 1,
        "pembahasan": "Konjungsi kausalitas digunakan untuk menghubungkan alasan (sebab) dengan simpulan atau dampak (akibat) dalam argumen."
    },
    {
        "id": 4,
        "materi": "Kaidah Kebahasaan Argumentasi",
        "pertanyaan": "Ciri kalimat fakta yang sering digunakan untuk memperkuat teks argumentasi adalah...",
        "opsi": [
            "Menggunakan kata 'sebaiknya' atau 'menurut saya'",
            "Bersifat subjektif dan belum tentu terjadi",
            "Memuat data objektif, angka, atau peristiwa yang dapat dibuktikan",
            "Berisi harapan penulis di masa depan"
        ],
        "jawaban": 2,
        "pembahasan": "Fakta adalah kenyataan objektif yang dapat diverifikasi kebenarannya, sehingga sangat kuat untuk mendukung argumen."
    },

    # --- TP 3: Menulis Teks Argumentasi (Ketahanan Pangan Lokal) ---
    {
        "id": 5,
        "materi": "Argumentasi Ketahanan Pangan",
        "pertanyaan": "Manakah pernyataan yang paling tepat sebagai argumen pendukung tema 'Ketahanan Pangan Lokal'?",
        "opsi": [
            "Masyarakat sebaiknya hanya mengonsumsi beras impor agar praktis.",
            "Diversifikasi pangan dengan singkong, jagung, dan sagu dapat mengurangi ketergantungan pada satu jenis bahan pokok.",
            "Pangan lokal tidak memiliki nilai gizi yang cukup bagi remaja.",
            "Petani lokal tidak perlu menanam umbi-umbian lagi."
        ],
        "jawaban": 1,
        "pembahasan": "Diversifikasi pangan lokal seperti jagung, singkong, dan sagu merupakan pilar utama ketahanan pangan nasional."
    },
    {
        "id": 6,
        "materi": "Argumentasi Ketahanan Pangan",
        "pertanyaan": "Dalam menulis teks argumentasi bertema ketahanan pangan lokal, bagian yang berisi penegasan kembali pendapat penulis di akhir teks disebut...",
        "opsi": ["Orientasi", "Pendahuluan", "Simpulan / Penegasan Ulang", "Komplikasi"],
        "jawaban": 2,
        "pembahasan": "Struktur teks argumentasi terdiri atas pendahuluan, tubuh argumen, dan simpulan/penegasan ulang."
    },

    # --- TP 4: Informasi Aktual dan Akurat dalam Teks Berita ---
    {
        "id": 7,
        "materi": "Teks Berita (Aktual & Akurat)",
        "pertanyaan": "Sebuah teks berita dikatakan bersifat 'aktual' apabila peristiwa yang diberitakan...",
        "opsi": [
            "Merupakan cerita khayalan yang menarik",
            "Baru saja terjadi atau sedang hangat diperbincangkan masyarakat",
            "Terjadi ratusan tahun yang lalu",
            "Hanya berdasarkan rumor tanpa narasumber"
        ],
        "jawaban": 1,
        "pembahasan": "Aktual berarti berita tersebut masih baru, hangat, dan relevan dengan situasi terkini."
    },
    {
        "id": 8,
        "materi": "Teks Berita (Aktual & Akurat)",
        "pertanyaan": "Agar informasi dalam teks berita bersifat akurat, hal yang wajib dilakukan penulis berita adalah...",
        "opsi": [
            "Menambahkan opini pribadi sebanyak-banyaknya",
            "Menggunakan judul yang melebih-lebihkan fakta",
            "Memverifikasi data, nama, waktu, dan keterangan narasumber terpercaya",
            "Menyalin berita tanpa mengecek kebenarannya"
        ],
        "jawaban": 2,
        "pembahasan": "Keakuratan berita dijaga dengan verifikasi fakta, data, serta mengutip narasumber yang kredibel."
    },

    # --- TP 5: Unsur dan Struktur Teks Berita ---
    {
        "id": 9,
        "materi": "Unsur & Struktur Berita",
        "pertanyaan": "Unsur pokok teks berita yang dikenal dengan rumus ADIKSIMBA (5W+1H) mencakup...",
        "opsi": [
            "Apa, Di mana, Kapan, Siapa, Mengapa, Bagaimana",
            "Alur, Dialog, Karakter, Setting, Tema, Amanat",
            "Abstrak, Orientasi, Krisis, Reaksi, Koda",
            "Argumen, Data, Ilustrasi, Kesimpulan"
        ],
        "jawaban": 0,
        "pembahasan": "ADIKSIMBA adalah akronim dari Apa, Di mana, Kapan, Siapa, Mengapa, dan Bagaimana."
    },
    {
        "id": 10,
        "materi": "Unsur & Struktur Berita",
        "pertanyaan": "Dalam struktur piramida terbalik teks berita, bagian yang memuat inti informasi paling penting di awal paragraf disebut...",
        "opsi": ["Ekor berita", "Teras berita (Lead)", "Tubuh berita", "Penutup berita"],
        "jawaban": 1,
        "pembahasan": "Teras berita (lead) berada di paragraf pertama dan merangkum informasi terpenting (biasanya Apa, Siapa, Kapan, Di mana)."
    },

    # --- TP 6: Menyajikan Berita Inovasi dalam Bentuk Vlog ---
    {
        "id": 11,
        "materi": "Vlog Berita Inovasi",
        "pertanyaan": "Hal yang membedakan penyajian berita inovasi dalam bentuk vlog dengan teks berita cetak adalah...",
        "opsi": [
            "Vlog tidak memerlukan fakta yang akurat",
            "Vlog memadukan unsur audio-visual, gaya tutur komunikatif, dan ekspresi langsung",
            "Vlog tidak boleh memuat informasi tentang inovasi",
            "Vlog hanya berisi teks panjang tanpa suara"
        ],
        "jawaban": 1,
        "pembahasan": "Vlog berita memanfaatkan visual, audio, intonasi, dan gaya penyampaian yang menarik tanpa meninggalkan akurasi fakta."
    },
    {
        "id": 12,
        "materi": "Vlog Berita Inovasi",
        "pertanyaan": "Langkah persiapan paling penting sebelum merekam vlog berita inovasi yang menghibur dan informatif adalah...",
        "opsi": [
            "Langsung merekam tanpa riset topik",
            "Menyusun naskah singkat (script) dan riset fakta inovasi yang akan dibahas",
            "Menghindari penggunaan gambar pendukung",
            "Berbicara secepat mungkin agar durasi pendek"
        ],
        "jawaban": 1,
        "pembahasan": "Riset fakta dan penyusunan naskah/poin pembicaraan memastikan vlog tetap akurat, terstruktur, dan enak ditonton."
    },

    # --- TP 7: Cerpen Berlatar Belakang Peristiwa Sejarah Indonesia ---
    {
        "id": 13,
        "materi": "Cerpen Sejarah Indonesia",
        "pertanyaan": "Ciri khas cerita pendek yang mengangkat latar belakang peristiwa sejarah Indonesia adalah...",
        "opsi": [
            "Seluruh tokohnya harus berupa makhluk luar angkasa",
            "Memadukan kisah fiksi tokoh dengan latar waktu, tempat, atau peristiwa sejarah nyata",
            "Hanya berisi daftar tanggal sejarah tanpa alur cerita",
            "Tidak memiliki konflik maupun tokoh"
        ],
        "jawaban": 1,
        "pembahasan": "Cerpen berlatar sejarah menggabungkan unsur imajinatif (tokoh/konflik fiksi) dengan latar peristiwa sejarah yang benar-benar terjadi."
    },
    {
        "id": 14,
        "materi": "Cerpen Sejarah Indonesia",
        "pertanyaan": "Unsur intrinsik yang paling kuat menandai latar sejarah dalam sebuah cerpen adalah...",
        "opsi": [
            "Latar waktu, latar tempat, dan suasana zaman tertentu",
            "Jumlah halaman cerpen",
            "Nama penerbit buku",
            "Ukuran huruf yang digunakan"
        ],
        "jawaban": 0,
        "pembahasan": "Latar waktu, tempat, dan suasana (misalnya masa penjajahan atau kemerdekaan) membangun nuansa sejarah dalam cerpen."
    },

    # --- TP 8: Nilai-Nilai dalam Cerita Pendek ---
    {
        "id": 15,
        "materi": "Nilai-Nilai Cerpen",
        "pertanyaan": "Nilai dalam cerpen yang berkaitan dengan perbuatan baik-buruk, etika, dan budi pekerti tokoh disebut nilai...",
        "opsi": ["Nilai budaya", "Nilai moral", "Nilai politik", "Nilai ekonomi"],
        "jawaban": 1,
        "pembahasan": "Nilai moral mengajarkan tentang akhlak, etika, kejujuran, serta sikap baik dan buruk dalam kehidupan."
    },
    {
        "id": 16,
        "materi": "Nilai-Nilai Cerpen",
        "pertanyaan": "Jika sebuah cerpen menceritakan semangat gotong royong warga desa membantu tetangga yang tertimpa musibah, nilai yang paling menonjol adalah...",
        "opsi": ["Nilai sosial", "Nilai religius", "Nilai estetika", "Nilai pendidikan"],
        "jawaban": 0,
        "pembahasan": "Nilai sosial berkaitan dengan kepedulian, kerja sama, dan interaksi antarmanusia dalam masyarakat."
    },

    # --- TP 9: Menulis Cerpen Berdasarkan Pengalaman Sehari-hari ---
    {
        "id": 17,
        "materi": "Menulis Cerpen",
        "pertanyaan": "Bagian alur cerpen ketika masalah atau pertentangan yang dialami tokoh mencapai titik paling menegangkan disebut...",
        "opsi": ["Orientasi", "Klimaks", "Resolusi", "Koda"],
        "jawaban": 1,
        "pembahasan": "Klimaks adalah puncak konflik dalam cerita sebelum menuju tahap penyelesaian (resolusi)."
    },
    {
        "id": 18,
        "materi": "Menulis Cerpen",
        "pertanyaan": "Ketika menulis cerpen berdasarkan pengalaman pribadi menggunakan kata ganti 'aku' sebagai tokoh utama, sudut pandang yang digunakan adalah...",
        "opsi": [
            "Orang pertama pelaku utama",
            "Orang ketiga serba tahu",
            "Orang ketiga pengamat",
            "Orang kedua"
        ],
        "jawaban": 0,
        "pembahasan": "Penggunaan kata ganti 'aku' yang mengalami langsung seluruh peristiwa disebut sudut pandang orang pertama pelaku utama."
    }
]

# Data item untuk Algoritma Greedy
ITEM_KARAPAN = [
    {"nama": "Jamu Kunyit Madura", "harga": 20, "manfaat": 35},
    {"nama": "Minyak Gosok Sapi", "harga": 35, "manfaat": 55},
    {"nama": "Kaleles Kayu Jati", "harga": 50, "manfaat": 95},
    {"nama": "Hiasan Mahkota Emas", "harga": 80, "manfaat": 130},
    {"nama": "Pakan Jagung Super", "harga": 15, "manfaat": 30},
]

# Data strategi untuk Dynamic Programming (0/1 Knapsack)
STRATEGI_PACU = [
    {"nama": "Start Kilat", "stamina": 2, "poin": 40},
    {"nama": "Pecut Ritmis", "stamina": 3, "poin": 70},
    {"nama": "Manuver Jalur Dalam", "stamina": 4, "poin": 95},
    {"nama": "Sprint Garis Akhir", "stamina": 5, "poin": 120},
]


# ==============================================================================
# 1. KONSEP DEF & REKURSIF: Bonus Kombo Jawaban Kuis Beruntun
# ==============================================================================
def hitung_bonus_kombo_rekursif(streak):
    if streak <= 0:
        return 0
    return (streak * 50) + hitung_bonus_kombo_rekursif(streak - 1)


# ==============================================================================
# 2. KONSEP DEF, FOR, & GREEDY: Rekomendasi Pembelian Item Optimal
# ==============================================================================
def rekomendasi_belanja_greedy(koin_pemain):
    item_terurut = sorted(
        ITEM_KARAPAN,
        key=lambda x: x["manfaat"] / x["harga"],
        reverse=True
    )

    terpilih = []
    sisa_koin = koin_pemain
    total_manfaat = 0

    for item in item_terurut:
        if sisa_koin >= item["harga"]:
            terpilih.append(item["nama"])
            sisa_koin -= item["harga"]
            total_manfaat += item["manfaat"]

    return {
        "item_terpilih": terpilih,
        "total_manfaat": total_manfaat,
        "sisa_koin": sisa_koin
    }


# ==============================================================================
# 3. KONSEP DEF, FOR, & DYNAMIC PROGRAMMING (0/1 Knapsack)
# ==============================================================================
def optimasi_stamina_dp(kapasitas_stamina):
    n = len(STRATEGI_PACU)
    dp = [[0 for _ in range(kapasitas_stamina + 1)] for _ in range(n + 1)]

    for i in range(1, n + 1):
        biaya_stamina = STRATEGI_PACU[i - 1]["stamina"]
        poin = STRATEGI_PACU[i - 1]["poin"]
        for w in range(1, kapasitas_stamina + 1):
            if biaya_stamina <= w:
                dp[i][w] = max(dp[i - 1][w], poin + dp[i - 1][w - biaya_stamina])
            else:
                dp[i][w] = dp[i - 1][w]

    strategi_terpilih = []
    w = kapasitas_stamina
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            strategi_terpilih.append(STRATEGI_PACU[i - 1]["nama"])
            w -= STRATEGI_PACU[i - 1]["stamina"]

    return {
        "poin_maksimal": dp[n][kapasitas_stamina],
        "strategi_optimal": strategi_terpilih
    }


# ==============================================================================
# 4. KONSEP IF-ELSE: Penentuan Gelar Joki
# ==============================================================================
def tentukan_gelar_joki(skor, pos_selesai):
    if pos_selesai >= 5 and skor >= 1500:
        return "Juara Agung Karapan Sapi Madura"
    elif pos_selesai >= 3 and skor >= 800:
        return "Joki Andal Pulau Garam"
    elif pos_selesai >= 1:
        return "Joki Muda Berbakat"
    else:
        return "Pelatih Pemula"


# ==============================================================================
# ROUTES FLASK
# ==============================================================================
@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/soal", methods=["GET"])
def ambil_soal():
    soal_terpilih = random.sample(BANK_SOAL, 5)
    hasil = []
    for idx, s in enumerate(soal_terpilih, start=1):
        hasil.append({
            "pos": idx,
            "id": s["id"],
            "materi": s["materi"],
            "pertanyaan": s["pertanyaan"],
            "opsi": s["opsi"]
        })
    return jsonify({"status": "ok", "soal": hasil})


@app.route("/api/cek_jawaban", methods=["POST"])
def cek_jawaban():
    data = request.get_json()
    soal_id = data.get("id")
    pilihan = data.get("pilihan")
    streak = int(data.get("streak", 0))

    soal_ditemukan = None
    for s in BANK_SOAL:
        if s["id"] == soal_id:
            soal_ditemukan = s
            break

    if soal_ditemukan is None:
        return jsonify({"error": "Soal tidak ditemukan"}), 404

    if pilihan == soal_ditemukan["jawaban"]:
        streak_baru = streak + 1
        bonus_rekursif = hitung_bonus_kombo_rekursif(streak_baru)
        return jsonify({
            "benar": True,
            "koin_tambah": 50,
            "skor_tambah": 200 + bonus_rekursif,
            "bonus_rekursif": bonus_rekursif,
            "streak_baru": streak_baru,
            "pembahasan": soal_ditemukan["pembahasan"]
        })
    else:
        return jsonify({
            "benar": False,
            "koin_tambah": 0,
            "skor_tambah": -100,
            "bonus_rekursif": 0,
            "streak_baru": 0,
            "jawaban_benar_teks": soal_ditemukan["opsi"][soal_ditemukan["jawaban"]],
            "pembahasan": soal_ditemukan["pembahasan"]
        })


@app.route("/api/analisis_akhir", methods=["POST"])
def analisis_akhir():
    data = request.get_json()
    skor = int(data.get("skor", 0))
    koin = int(data.get("koin", 0))
    pos_selesai = int(data.get("pos_selesai", 0))
    stamina = min(max(int(data.get("nyawa", 1)) * 3, 3), 10)

    return jsonify({
        "gelar": tentukan_gelar_joki(skor, pos_selesai),
        "greedy": rekomendasi_belanja_greedy(koin),
        "dp": optimasi_stamina_dp(stamina),
        "stamina_tersedia": stamina
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
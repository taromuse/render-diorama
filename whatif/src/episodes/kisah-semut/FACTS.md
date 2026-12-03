# FACTS — kisah-semut ("Kisah Semut Kecil dan Pasukan Raja")

Episode CERITA (sub-format "Kisah"), bukan episode sains. Aturan sumbernya sama ketatnya
dengan kisah-yunus, kisah-ababil dan kisah-gua-tsur (pedoman validasi yang disahkan user
2026-12-01), ditambah satu kekhususan episode ini: **ceritanya dituturkan orang-pertama
oleh semutnya sendiri** (gaya yang dipilih user 2026-12-03 lewat paket uji
`~/workspace/what-if-test/semut-sulaiman-paket-uji.md`: Hook 3 + Bentuk A).

- **Sumber utama: Al-Qur'an** — QS An-Naml (27): 17–19, terjemahan resmi **Kemenag**,
  dicek 2026-12-03 dari situs resmi Kemenag
  (https://bimasislam.kemenag.go.id/al-quran/an-naml). Teks resminya persis di bagian
  "Verifikasi Kemenag" di bawah.
- **Nabi Sulaiman TIDAK digambar dalam bentuk apa pun** — tidak sebagai figur, tidak
  sebagai siluet, tidak sebagai bayangan seseorang. Pasukan hanya hadir sebagai
  kaki-kaki raksasa buram di kabut debu, satu bayangan besar, siluet burung jauh,
  dan suara derap. Senyumnya (ayat 19) disampaikan lewat berhentinya derap dan
  kembalinya cahaya — bukan lewat gambar wajah.
- **Jin TIDAK digambar dan tidak dihitung dalam narasi.** Ayat 17 menyebut bala tentara
  Sulaiman terdiri dari jin, manusia, dan burung. Makhluk gaib tidak pernah digambar
  di seri ini; narasi beat 3 hanya menyebut yang terlihat di gambar (manusia yang
  berbaris, burung-burung di atasnya) dan berjangkar pada frasa ayat "diatur dengan
  tertib". Ini penyempitan cakupan yang disengaja dan dicatat di sini, bukan tambahan.
- **Semutnya tidak diberi nama.** Terjemahan Kemenag menyebut penuturnya "ratu semut";
  narasi orang-pertama memakai "aku" saja dan tidak pernah memberi nama atau gelar lain.
- **Bentuk semut TERKUNCI**: Bentuk A "Alami" pilihan user (2026-12-03) — 6 kaki menempel
  di toraks, 3 ruas badan (kepala/toraks/gaster) dengan pinggang petiole dua bintik,
  antena bersiku, satu mata kecil polos, tanpa wajah/senyum. Komponen `Semut` di
  `sets.tsx` disalin byte-faithful dari berkas desain yang disetujui
  (`src/semut-desain/makhluk.tsx`); komposisi shot pembuka S1 adalah komposisi still
  yang disetujui user ("lolos", 2026-12-03), termasuk pil teks Hook 3 di atasnya.

## Verifikasi Kemenag — QS An-Naml (27): 17–19, teks resmi persis

Dicek 2026-12-03 dari situs resmi Kemenag (bimasislam.kemenag.go.id/al-quran/an-naml),
sebagaimana tercatat di paket uji.

| Ayat | Indonesia resmi (Kemenag, persis) |
|---|---|
| 27:17 | "Untuk Sulaiman dikumpulkanlah bala tentara dari (kalangan) jin, manusia, dan burung, lalu mereka diatur dengan tertib." |
| 27:18 | "…hingga ketika sampai di lembah semut, ratu semut berkata, 'Wahai para semut, masuklah ke dalam sarangmu agar kamu tidak diinjak oleh Sulaiman dan bala tentaranya, sedangkan mereka tidak menyadarinya.'" |
| 27:19 | "Dia (Sulaiman) tersenyum seraya tertawa karena (mendengar) perkataan semut itu. Dia berdoa, 'Ya Tuhanku, anugerahkanlah aku (ilham dan kemampuan) untuk tetap mensyukuri nikmat-Mu yang telah Engkau anugerahkan kepadaku dan kepada kedua orang tuaku dan untuk tetap mengerjakan kebajikan yang Engkau ridai. (Aku memohon pula) masukkanlah aku dengan rahmat-Mu ke dalam golongan hamba-hamba-Mu yang saleh.'" |

**Yang dikutip kata-per-kata di naskah:**
- **Beat 5 + 6 = ucapan semut ayat 18, utuh dan persis**: "Wahai para semut, masuklah ke
  dalam sarangmu agar kamu tidak diinjak oleh Sulaiman dan bala tentaranya, sedangkan
  mereka tidak menyadarinya." Dua beat adalah satu kalimat yang sama, dipotong di koma
  untuk pergantian shot; urutan kata tidak berubah.
- **Beat 15 = penggalan persis ayat 18** (baris pahlawan/readout, pola kisah-gua-tsur
  beat 18): "Wahai para semut, masuklah ke dalam sarangmu." Pil di layar: "QS AN-NAML · 18".
- **Beat 12 + 13 = kalimat pertama doa ayat 19, utuh dan persis**: "Ya Tuhanku,
  anugerahkanlah aku (ilham dan kemampuan) untuk tetap mensyukuri nikmat-Mu yang telah
  Engkau anugerahkan kepadaku dan kepada kedua orang tuaku dan untuk tetap mengerjakan
  kebajikan yang Engkau ridai." Kata-kata dalam tanda kurung resmi — "(ilham dan
  kemampuan)" — **diucapkan sebagai kata biasa tanpa tanda kurung**, urutannya sama
  persis; tanda kurung adalah penanda sisipan penerjemah, bukan kata yang dibuang.
- **Yang SENGAJA tidak dikutip (pemotongan cakupan karena durasi, dicatat jujur):**
  kalimat kedua doa ayat 19 — "(Aku memohon pula) masukkanlah aku dengan rahmat-Mu ke
  dalam golongan hamba-hamba-Mu yang saleh." Episode menargetkan 45–60 detik; doa
  lengkap akan mendorong total melewati rentang itu. Kalimat pertama (syukur atas
  nikmat) adalah inti yang langsung menjawab ucapan semut. Kalau episode diperpanjang,
  kalimat kedua ini yang pertama ditambahkan kembali.

**Pemetaan beat ke sumber:**
- Beat 1 — Hook 3 pilihan user (kalimat pembuka format, bukan kutipan).
- Beat 2 — bingkai naratif: getaran tanah sebagai tanda datangnya pasukan (ayat 17).
- Beat 3 — berjangkar ayat 17 ("diatur dengan tertib" → "berbaris tertib"; burung-burung
  adalah unsur ayat yang digambar). Jin tidak disebut/di gambar (lihat aturan di atas).
- Beat 4 — bingkai naratif menuju ucapan ayat 18.
- Beat 5–6 — **kutipan persis ayat 18** (di atas).
- Beat 7 — kelanjutan naratif dari perintah ayat 18 (koloni masuk sarang).
- Beat 8–10 — bingkai naratif: menunggu di dalam gelap, pasukan melintas di atas,
  lalu berhenti (jembatan menuju ayat 19).
- Beat 11 — ayat 19 dinyatakan sebagai berita: "Dia (Sulaiman) tersenyum … karena
  (mendengar) perkataan semut itu" → "Nabi Sulaiman mendengarnya — dan tersenyum."
  Bukan kutipan; redaksi berita.
- Beat 12–13 — **kutipan persis doa ayat 19, kalimat pertama** (di atas).
- Beat 14 — kesimpulan naratif dari maksud peringatan ayat 18 (pasukan berlalu, koloni
  selamat). Bukan kutipan.
- Beat 15 — **penggalan persis ayat 18** sebagai readout (di atas).
- Beat 16 — **fakta sains modern, terpisah dari kisah** (lihat bagian koda di bawah).
- Beat 17 — pertanyaan penutup standar seri.

**Verifikasi transkrip rekaman** (rekaman 2026-12-03, Enthused Chalkboard speed 115;
alignment faster-whisper base cocok 99% dari kata naskah; kata-kata kutipan dicek
karakter-per-karakter terhadap teks Kemenag di atas lewat words.json):

- **Semua 17 beat cocok token-per-token dengan naskah** (150 token, diverifikasi
  dengan aturan tokenizer yang sama dengan pipa suara).
- **Beat 5+6 (ucapan semut, ayat 18): PERSIS** — urutan kata identik dengan teks
  Kemenag, termasuk "sedangkan mereka tidak menyadarinya."
- **Beat 12+13 (doa, ayat 19 kalimat pertama): PERSIS** — urutan kata identik dengan
  teks Kemenag; "nikmat-Mu" terekam sebagai dua token ("nikmat", "Mu") oleh tokenizer,
  kata yang diucapkan sama.
- **Beat 15 (penggalan ayat 18): PERSIS.**
- Durasi suara 59,692 dtk; kata terakhir selesai 59,652 dtk; total episode dengan
  ekor 0,35 dtk = **1800 frame = 60,0 dtk** (di dalam rentang standar 45–60 dtk).

## Koda sains (TERPISAH dari kisah — bukan bagian cerita)

- **Yang dipakai (beat 16):** semut pengangkut daun masih bisa membawa beban sekitar
  **9x berat badannya** — Segre & Taylor 2019 (via antark.net), dicek di paket uji
  2026-12-03. Diucapkan "sembilan kali berat badannya"; di layar "±9× BERAT BADAN"
  dengan pil sumber "SEGRE & TAYLOR · 2019". Shot-nya skematik biru-hijau tua, terpisah
  visual dari dunia kisah (pola koda kisah-gua-tsur S19).
- **Yang SENGAJA tidak dipakai:**
  - Angka populer **"50x berat badan"** — berlebihan untuk beban yang benar-benar
    dibawa; tidak dipakai agar tidak menyesatkan.
  - Angka **~5.000x** dari riset sendi leher semut ladang (Ohio State, Journal of
    Biomechanics 2014) — itu **daya tahan sendi leher terhadap tarikan, BUKAN beban
    yang diangkat**; tidak dipakai sama sekali di episode ini agar tidak terbaca
    sebagai kapasitas angkat.

## Detail yang sengaja TIDAK dimasukkan

- Nama semut selain sebutan Qur'an ("ratu semut" — itupun tidak diucapkan; narasi
  memakai "aku").
- Lokasi lembah semut, jumlah semut/pasukan, dialog tambahan apa pun. Satu-satunya
  ucapan tokoh di dalam cerita adalah peringatan ayat 18 dan doa ayat 19.
- Unsur jin dalam bentuk visual apa pun (makhluk gaib tidak digambar di seri ini).
- Senyum/tawa Sulaiman sebagai gambar — hanya disampaikan lewat narasi dan cahaya.
- Angka tahun, nama tempat selain yang di ayat, dan segala detail tafsir yang tidak
  diperlukan cerita.

## Suara dan SFX

- Narasi: Muse TTS **Enthused Chalkboard** (avocado_v2:vg_id_m28), bahasa id,
  speed 115, via `tools/voice_muse.py`; per-beat di-resample eksplisit 24k→44,1k
  (soxr); alignment faster-whisper (model base, bahasa id) direkonsiliasi ke naskah.
- **Tanpa musik** (standar seri Islami: narasi + SFX saja). Stem `music.wav` tetap
  dikirim sebagai file **senyap terverifikasi** (maks. abs 0) dengan `musicVol: 0` —
  kewajiban pola stitch (pelajaran render yunus v1).
- SFX: 7 klip, semuanya dari pustaka bersama (0 dibuat baru): `title_boom` (judul),
  `roof_wind` (angin lembah, sangat pelan), `step` diturunkan nadanya (derap pasukan
  jauh + langkah semut dipercepat/dinaikkan nadanya untuk lari koloni), `land`
  diturunkan nadanya (hentakan kaki raksasa di atas sarang), `drone_hit` (gemuruh
  lintasan di atas), `sparkle` (cahaya doa), `ding` (pil ayat + angka koda).
  Level stem SFX ditundukkan ke suara dengan pola seri (`levels.sfx_lu −3.0`).
- **Kesenjangan jujur:** pustaka tidak punya suara derap pasukan sungguhan, suara
  kerumunan semut, atau suara sayap burung jauh — derap dibangun dari klip langkah
  yang diturunkan nadanya, lari koloni dari klip langkah yang dinaikkan nadanya
  sangat pelan; keduanya pendekatan terdekat dari pustaka, bukan rekaman asli.

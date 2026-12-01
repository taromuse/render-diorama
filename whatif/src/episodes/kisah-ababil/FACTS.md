# FACTS — kisah-ababil ("Kisah Pasukan Gajah dan Burung Ababil")

Episode CERITA (sub-format "Kisah Nabi"), bukan episode sains. Aturan sumbernya sama ketatnya
dengan kisah-yunus (pedoman validasi yang disahkan user 2026-12-01):

- **Sumber utama: Al-Qur'an** — QS Al-Fil (105): 1–5, diverifikasi terhadap terjemahan resmi
  **Kemenag** langsung ke API resmi di balik quran.kemenag.go.id (`web-api.qurankemenag.net`,
  endpoint `quran-ayah`), dicek 2026-12-01. Teks resminya persis di bagian "Verifikasi
  Kemenag" di bawah.
- **Sumber sekunder: Tafsir Ibnu Katsir** (ringkas di quran.com, tafsir QS 105:4 yang memuat
  "A Summary of the Story of the People of the Elephant"; dan teks lengkap terjemahan Inggris
  Tafsir Ibnu Katsir untuk surah 105 via archive.org, yang merangkum sirah Ibnu Ishaq) —
  hanya untuk rincian pendukung, selalu dilabeli pendukung, tidak pernah disajikan sebagai
  teks ayat.
- **Tidak ada nabi yang digambar.** Peristiwa ini terjadi pada Tahun Gajah — menurut tradisi,
  tahun kelahiran Nabi Muhammad ﷺ — tetapi beliau **tidak digambar dalam bentuk apa pun**
  (tidak sebagai bayi, tidak sebagai siluet). Cerita berjalan lewat Ka'bah, gajah, pasukan,
  penduduk Makkah, dan burung-burung. Tidak ada malaikat, tidak ada penggambaran Allah.
- Kekerasan **tidak digambarkan secara grafis**: kekalahan pasukan ditunjukkan lewat panji
  yang jatuh, barisan yang lari, dan motif ayat 5 (daun yang dimakan ulat) — tanpa luka,
  tanpa tubuh bergelimpangan.

## Verifikasi Kemenag — QS Al-Fil (105): 1–5, teks resmi persis

Diambil 2026-12-01 dari API resmi Kemenag:
`https://web-api.qurankemenag.net/quran-ayah?start=0&limit=5&surah=105`
(permintaan polos dibalas 403; dengan header peramban standar API menyajikan datanya —
itulah API yang sama yang dipakai situs resmi quran.kemenag.go.id).

| Ayat | Latin resmi | Indonesia resmi (Kemenag, persis) |
|---|---|---|
| 105:1 | "Alam tara kaifa fa'ala rabbuka bi'aṣḥābil-fīl(i)." | "Tidakkah engkau (Nabi Muhammad) memperhatikan bagaimana Tuhanmu telah bertindak terhadap pasukan bergajah?" |
| 105:2 | "Alam yaj'al kaidahum fī taḍlīl(in)." | "Bukankah Dia telah menjadikan tipu daya mereka itu sia-sia?" |
| 105:3 | "Wa arsala 'alaihim ṭairan abābīl(a)." | "Dia mengirimkan kepada mereka burung yang berbondong-bondong" |
| 105:4 | "Tarmīhim biḥijāratim min sijjīl(in)." | "yang melempari mereka dengan batu dari tanah liat yang dibakar," |
| 105:5 | "Fa ja'alahum ka'aṣfim ma'kūl(in)." | "sehingga Dia menjadikan mereka seperti daun-daun yang dimakan (ulat)." |

**Perbedaan yang ditangkap verifikasi ini** (draf riset awal mengambil teks dari cermin
Wikipedia/SantriOnline): ayat 1 resmi berbunyi "(Nabi Muhammad)", bukan "(Muhammad)";
ayat 3 resmi berbunyi "Dia mengirimkan kepada mereka…" **tanpa** kata "dan" di depan dan
tanpa koma di akhir (cermin menulis "dan Dia mengirimkan…,"). Teks resmi di atas yang berlaku.

**Yang dikutip kata-per-kata di naskah:**
- Beat 14 = ayat 105:3 **persis**: "Dia mengirimkan kepada mereka burung yang
  berbondong-bondong."
- Beat 17 memuat penggalan persis ayat 105:4: "batu dari tanah liat yang dibakar".
- Beat lain adalah narasi yang berjangkar pada ayat (bukan kutipan), sama seperti pola
  kisah-yunus; kalimat Abdul Muthalib (beat 7) adalah kutipan **sirah** (lihat di bawah),
  bukan ayat, dan tidak disajikan sebagai ayat.

## Ayat per beat naskah

| Beat | Isi | Sumber |
|---|---|---|
| 1 | Pasukan besar datang membawa gajah raksasa | **QS 105:1** ("pasukan bergajah"); besarnya pasukan dari ringkasan Ibnu Katsir ("a huge and powerful army") |
| 2 | Dipimpin Abrahah, penguasa Yaman | Pendukung — Tafsir Ibnu Katsir: Abrahah, gubernur/penguasa Yaman dari Habasyah |
| 3 | Mereka mau menghancurkan Ka'bah di Makkah | **QS 105:1** + Ibnu Katsir: Abrahah bersumpah berangkat menghancurkan Ka'bah "stone by stone"; gereja Al-Qullays di Sana'a yang ia bangun untuk menyaingi Ka'bah adalah latar penyebabnya (tidak dinarasikan — lihat singkiran) |
| 4 | Pasukan merampas unta Abdul Muthalib | Pendukung — Ibnu Katsir (dari Ibnu Ishaq): pasukan menangkap unta dan hewan gembala penduduk Makkah di Al-Mughammas dekat Makkah, termasuk unta Abdul Muthalib (jumlahnya ±200 menurut riwayat — **angkanya tidak diucapkan**) |
| 5–6 | Abdul Muthalib menemui Abrahah; hanya meminta untanya kembali | Pendukung — Ibnu Katsir: pertemuan itu; Abrahah heran ia hanya membicarakan untanya |
| 7 | "Rumah ini punya Tuhan yang akan melindunginya" | Pendukung — Ibnu Katsir: "Verily, I am the lord of the camels. As for the House, it has its Lord Who will defend it." (dirender ke Bahasa Indonesia sebagai kutipan sirah, bukan ayat). Unta-unta lalu dikembalikan |
| 8 | Abdul Muthalib mengajak kaumnya naik ke bukit | Pendukung — Ibnu Katsir (Ibnu Ishaq): ia memerintahkan penduduk meninggalkan Makkah dan berlindung di puncak-puncak gunung; ia memegang gelang pintu Ka'bah sebelum pergi |
| 9 | Kota kosong; Ka'bah berdiri sendiri | Kelanjutan naratif dari beat 8 |
| 10 | Gajah terdepan bernama Mahmud melangkah maju | Pendukung — Ibnu Katsir/sirah: gajah terdepan bernama **Mahmud** |
| 11 | Di depan Makkah, gajah berhenti dan berlutut | Pendukung — Ibnu Katsir: Mahmud berlutut menolak maju ke arah Makkah (setelah Nufayl bin Habib membisikinya — bisikan itu tidak didramatisasi) |
| 12 | Dipukul dan ditarik, gajah tetap menolak maju | Pendukung — Ibnu Katsir: mereka memukul dan menariknya, ia tetap menolak; diarahkan ke Yaman/Syam/timur ia bangkit dan berjalan cepat, diarahkan ke Makkah ia berhenti |
| 13 | Allah menjadikan tipu daya mereka sia-sia | **QS 105:2** (narasi berjangkar; redaksi resmi berbentuk pertanyaan, naskah menyatakannya sebagai kalimat berita) |
| 14 | Allah mengirimkan burung yang berbondong-bondong | **QS 105:3 — KUTIPAN PERSIS KEMENAG** |
| 15 | Burung-burung kecil datang berkelompok-kelompok | **QS 105:3**: makna "abābīl" = datang berkelompok-kelompok/berbondong-bondong (Ibnu Abbas dalam Ibnu Katsir: "in divisions, just as camels march in divisions") — "ababil" **bukan** nama spesies burung |
| 16 | Burung melempari pasukan dengan batu | **QS 105:4** |
| 17 | Batu dari tanah liat yang dibakar | **QS 105:4 — penggalan persis Kemenag** ("sijjīl" = tanah liat yang dibakar/keras) |
| 18 | Pasukan besar lari tunggang langgang | Pendukung — Ibnu Katsir: "They fled in panic along the road" |
| 19 | Mereka seperti daun-daun yang dimakan ulat | **QS 105:5** (narasi berjangkar; di layar sebagai motif daun berlubang yang jatuh — tanpa kekerasan grafis) |
| 20 | Ka'bah tetap berdiri dengan aman | Kelanjutan naratif; Ka'bah selamat adalah inti QS 105:1–5 |
| 21 | Tahun itu dikenal sebagai Tahun Gajah | Pendukung/tradisi — Ibnu Katsir: peristiwa ini terjadi pada tahun kelahiran Nabi ﷺ "according to the most popular opinion"; tahunnya dikenal sebagai Tahun Gajah. **Tidak ada angka tahun (570 M) yang diucapkan** — itu penanggalan tradisi sejarah, bukan teks ayat |
| 22 | Koda sains: gajah Afrika jantan bisa enam ton | Sains modern, TERPISAH dari kisah — Britannica (lihat bagian koda) |
| 23 | Pertanyaan penutup untuk penonton | — (pola penutup seri, sama seperti kisah-yunus) |

## Sengaja DISINGKIRKAN (tidak ada dasar kokoh, diperselisihkan, atau tidak layak gambar)

- **Angka tahun 570 M** sebagai fakta — penanggalan tradisi sejarah; naskah hanya berkata
  "Tahun Gajah", tanpa tahun Masehi.
- **Jumlah pasukan (60.000) dan jumlah gajah** (satu/beberapa/delapan — riwayat berbeda-beda)
  — tidak disebut angka apa pun.
- **Ukuran dan jumlah batu** (riwayat: tiga batu per burung, sebesar kacang/biji-bijian, satu
  di paruh dan dua di cakar) — Al-Qur'an tidak menyebut ukuran/jumlah; tidak diucapkan.
  Di gambar, burung membawa batu kecil generik di cakarnya (ayat 4 memang menyatakan
  burung-burung itu melempari mereka dengan batu).
- **Rincian grafis kekalahan** (batu menembus tubuh, tubuh hancur, cara Abrahah wafat —
  riwayatnya berbeda-beda dan grafis) — tidak dinarasikan, tidak digambar. Kekalahan
  ditunjukkan lewat pelarian, panji jatuh, dan motif daun ayat 5.
- **Spesies burung** — "ababil" adalah kata sifat (berbondong-bondong), bukan nama jenis;
  burung digambar generik kecil (riwayat menyebut "seperti walet, dari arah laut" —
  tidak diklaim di naskah).
- **Insiden gereja Al-Qullays dibakar/dikotori** sebagai pemicu — ada di tafsir, tetapi
  naskah cukup pada niat menghancurkan Ka'bah (QS 105:1 + sumpah Abrahah di tafsir).
- **Bisikan Nufayl bin Habib ke telinga gajah dan syairnya** sesudah peristiwa — ada di
  Ibnu Katsir/Ibnu Ishaq; tidak didramatisasi (gajah berlututnya yang dipakai).
- **Tawaran sepertiga kekayaan Tihamah** dari pihak Quraisy dan **100 hewan yang diikat
  dekat Ka'bah** (riwayat Muqatil) — rincian tambahan yang lemah/tidak perlu; tidak dipakai.
- **Dialog lengkap Abrahah–Abdul Muthalib** — hanya kalimat kuncinya yang dipakai (beat 7).

## Koda sains (terpisah jelas dari kisah; beat 22)

- Gajah Afrika (semak/savana) adalah hewan darat terbesar yang hidup saat ini; **jantannya
  berbobot antara 4.500–6.100 kg** dan spesiesnya bisa mencapai 8.000 kg (9 ton).
- Sumber: Encyclopaedia Britannica, "African bush elephant" (dicek 2026-12-01):
  "Male bush elephants can grow up to 3.2–4 meters tall at the shoulder and weigh between
  4,500 and 6,100 kg"; dan "elephant" (Britannica): "The African savanna, or bush, elephant
  (Loxodonta africana) weighs up to 8,000 kg (9 tons)… largest living land animal."
- Angka yang diucapkan: "enam ton" (dari batas atas jantan 6.100 kg); di layar: "6 TON"
  dengan chip "GAJAH AFRIKA". Koda ini tidak mengklaim apa pun tentang gajah dalam kisah
  (gajah pasukan Abrahah adalah gajah perang Asia/Afrika menurut riwayat — tidak dibahas).

## Suara

Narasi + efek suara saja (standar seri Islami): **tanpa** alas musik, tanpa dengung ruang.
Stem musik tetap dibuat **senyap mutlak** (syarat teknis stitch) dengan `musicVol: 0`,
sama seperti kisah-yunus. Semua efek dari pustaka bersama (**0 dibuat baru**): title_boom
(judul), land dipitch turun sebagai langkah gajah (pustaka tidak punya suara langkah gajah
khusus), step (langkah penduduk), roof_wind sangat pelan (0,04) hanya di shot kota kosong —
pelajaran dari kisah-yunus v3: angin tidak boleh menenggelamkan narasi, dan `levels.sfx_lu`
di jangkar −3,0 — class_murmur (keramaian bukit/kota), gasp (keheranan pengawal gajah),
drone_hit (titik balik), fall_whoosh berulang (batu jatuh), land (debuk batu), paper_land
(daun jatuh), sparkle (Ka'bah aman), ding (angka/tahun utama).
**Kesenjangan jujur pustaka:** tidak ada suara trompet gajah, tidak ada suara kepak sayap
kawanan burung, tidak ada suara hujan batu khusus — didekati dengan efek di atas.

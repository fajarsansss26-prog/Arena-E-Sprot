// ======================================
// 0. DATA & FUNGSI BANTU
// (dipakai oleh bagian-bagian di bawah)
// ======================================

// Jumlah pemain UTAMA tiap game. Ditambah 1 cadangan untuk semuanya.
const aturanGame = {
    "Mobile Legends": 5,
    "PUBG Mobile": 4,
    "Free Fire": 4
};

// Game yang formatnya 1 tim lawan 1 tim.
// Game lain (PUBG Mobile, Free Fire) memakai sistem ronde dengan banyak tim.
const gameHeadToHead = ["Mobile Legends"];

function adalahHeadToHead(game) {
    return gameHeadToHead.includes(game);
}

const namaBulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

// Membuat kode tiket baru: nomor TERBESAR yang sudah dipakai + 1.
// Kalau belum ada tim sama sekali, hasilnya ARENA-001.
function buatKodeTiket(semuaTim) {
    let terbesar = 0;

    semuaTim.forEach(function (tim) {
        // "ARENA-007" -> buang "ARENA-" -> "007" -> angka 7
        const nomor = parseInt(String(tim.kodeTiket || "").replace("ARENA-", ""), 10);

        if (!isNaN(nomor) && nomor > terbesar) {
            terbesar = nomor;
        }
    });

    return "ARENA-" + String(terbesar + 1).padStart(3, "0");
}

// ---------- LocalStorage: data tim ----------

function ambilPeserta() {
    try {
        const data = JSON.parse(localStorage.getItem("arenaPeserta"));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function simpanPeserta(daftar) {
    try {
        localStorage.setItem("arenaPeserta", JSON.stringify(daftar));
        return true;
    } catch (error) {
        return false;
    }
}

// ---------- LocalStorage: data jadwal ----------

function ambilJadwal() {
    try {
        const data = JSON.parse(localStorage.getItem("arenaJadwal"));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function simpanJadwal(daftar) {
    try {
        localStorage.setItem("arenaJadwal", JSON.stringify(daftar));
        return true;
    } catch (error) {
        return false;
    }
}

// Mengambil daftar nama tim yang ikut dalam satu jadwal.
// Jadwal head-to-head menyimpan timA & timB, jadwal ronde menyimpan array "tim".
// (Jadwal lama tanpa "format" otomatis dianggap head-to-head.)
function ambilTimJadwal(j) {
    if (Array.isArray(j.tim)) {
        return j.tim;
    }
    return [j.timA, j.timB];
}

// Teks judul pertandingan, dipakai di tabel dan di kotak konfirmasi hapus
function judulJadwal(j) {
    if (Array.isArray(j.tim)) {
        return j.namaRonde + " (" + j.tim.length + " tim)";
    }
    return j.timA + " vs " + j.timB;
}

// "2026-12-20" -> "20 Desember 2026"
function formatTanggal(teks) {
    const bagian = teks.split("-"); // ["2026", "12", "20"]
    return parseInt(bagian[2], 10) + " " + namaBulan[parseInt(bagian[1], 10) - 1] + " " + bagian[0];
}

// ---------- Pesan di atas tombol form ----------

// jenis = "error" (merah) atau "sukses" (hijau)
function tampilkanPesan(jenis, teks) {
    const kotakPesan = document.getElementById("pesanForm");
    if (!kotakPesan) return;

    kotakPesan.className = "pesan " + jenis;
    kotakPesan.textContent = teks;
    kotakPesan.scrollIntoView({ behavior: "smooth", block: "center" });
}

function sembunyikanPesan() {
    const kotakPesan = document.getElementById("pesanForm");
    if (kotakPesan) {
        kotakPesan.className = "pesan";
        kotakPesan.textContent = "";
    }
}


// ======================================
// 1. MENGATUR JUMLAH PEMAIN BERDASARKAN GAME
// ======================================

const gameSelect = document.getElementById("game");
const playersContainer = document.getElementById("playersContainer");

const teksAwalPemain = "<p>Pilih game terlebih dahulu untuk mengisi anggota tim.</p>";

if (gameSelect && playersContainer) {

    gameSelect.addEventListener("change", function () {

        const game = gameSelect.value;
        sembunyikanPesan();

        // Kalau belum memilih game, tampilkan petunjuk lagi
        if (!aturanGame[game]) {
            playersContainer.innerHTML = teksAwalPemain;
            return;
        }

        const jumlahUtama = aturanGame[game];
        const jumlahTotal = jumlahUtama + 1; // +1 pemain cadangan

        playersContainer.innerHTML = "";

        for (let i = 1; i <= jumlahTotal; i++) {

            // Pemain nomor terakhir = cadangan, sisanya = utama
            let keterangan = "Pemain " + i;
            if (i > jumlahUtama) {
                keterangan += " (Cadangan)";
            } else {
                keterangan += " (Utama)";
            }

            const group = document.createElement("div");
            group.className = "form-group";

            const label = document.createElement("label");
            label.textContent = keterangan;

            const input = document.createElement("input");
            input.type = "text";
            input.name = "players[]";
            input.placeholder = "Masukkan nama " + keterangan;
            input.required = true;

            group.appendChild(label);
            group.appendChild(input);
            playersContainer.appendChild(group);
        }
    });
}


// ======================================
// 2. PROSES PENDAFTARAN TIM
// ======================================

const registrationForm = document.getElementById("registrationForm");

if (registrationForm) {

    registrationForm.addEventListener("submit", function (event) {

        event.preventDefault();
        sembunyikanPesan();

        // Pemeriksaan bawaan HTML (required, email, pattern nomor WA)
        if (!registrationForm.checkValidity()) {
            registrationForm.reportValidity();
            return;
        }

        // trim() membuang spasi di awal & akhir
        const game = document.getElementById("game").value;
        const teamName = document.getElementById("teamName").value.trim();
        const leaderName = document.getElementById("leaderName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();

        // Mengambil seluruh nama pemain
        const playerInputs = document.querySelectorAll(
            '#playersContainer input[name="players[]"]'
        );

        const players = [];
        playerInputs.forEach(function (input) {
            players.push(input.value.trim());
        });

        // ---------- Validasi tambahan ----------

        // 1. Tidak boleh ada isian yang hanya berisi spasi
        if (teamName === "" || leaderName === "" || players.includes("")) {
            tampilkanPesan("error", "Semua kolom wajib diisi, tidak boleh hanya spasi.");
            return;
        }

        // 2. Nama pemain tidak boleh kembar
        const namaKecil = players.map(function (nama) {
            return nama.toLowerCase();
        });
        const adaKembar = namaKecil.some(function (nama, index) {
            return namaKecil.indexOf(nama) !== index;
        });

        if (adaKembar) {
            tampilkanPesan("error", "Nama pemain tidak boleh sama. Periksa lagi anggota tim.");
            return;
        }

        // 3. Nama tim tidak boleh sudah terdaftar
        const daftarPeserta = ambilPeserta();

        const timSudahAda = daftarPeserta.some(function (peserta) {
            return peserta.teamName.toLowerCase() === teamName.toLowerCase();
        });

        if (timSudahAda) {
            tampilkanPesan("error", "Nama tim \"" + teamName + "\" sudah terdaftar. Gunakan nama lain.");
            return;
        }

        // ---------- Simpan data ----------

        const kodeTiket = buatKodeTiket(daftarPeserta);

        const dataPeserta = {
            kodeTiket: kodeTiket,
            game: game,
            teamName: teamName,
            leaderName: leaderName,
            email: email,
            phone: phone,
            players: players
        };

        daftarPeserta.push(dataPeserta);

        if (!simpanPeserta(daftarPeserta)) {
            tampilkanPesan("error", "Data gagal disimpan. Pastikan browser mengizinkan penyimpanan.");
            return;
        }

        registrationForm.reset();
        playersContainer.innerHTML = teksAwalPemain;
        tampilkanPesan(
            "sukses",
            "Pendaftaran berhasil! Tim \"" + teamName + "\" mendapat kode tiket " + kodeTiket + "."
        );
    });
}


// ======================================
// 3. MENAMPILKAN & MENGHAPUS DATA PESERTA
// ======================================

const participantTable = document.getElementById("participantTable");

if (participantTable) {

    // Menambah SATU baris tim ke tabel.
    // indexSimpan = urutan data di LocalStorage (angka).
    function tambahBaris(peserta, indexSimpan) {

        const row = document.createElement("tr");
        row.className = "baris-tim"; // penanda baris data (dipakai oleh pencarian)

        // Nama tim HARUS tetap di kolom pertama (pencarian membaca kolom pertama).
        const dataKolom = [
            peserta.teamName,
            peserta.game,
            peserta.leaderName,
            peserta.players.length,
            peserta.kodeTiket || "-"
        ];

        dataKolom.forEach(function (data) {
            const cell = document.createElement("td");
            cell.textContent = data;
            row.appendChild(cell);
        });

        // Kolom terakhir: Aksi (tombol Hapus)
        const cellAksi = document.createElement("td");

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "btn-hapus";
        tombolHapus.textContent = "Hapus";

        tombolHapus.addEventListener("click", function () {
            hapusTim(indexSimpan, peserta.teamName);
        });

        cellAksi.appendChild(tombolHapus);
        row.appendChild(cellAksi);
        participantTable.appendChild(row);
    }

    // Menghapus satu tim dari LocalStorage, lalu menggambar ulang tabel.
    function hapusTim(indexSimpan, namaTim) {

        const yakin = confirm("Hapus tim \"" + namaTim + "\" dari daftar peserta?");
        if (!yakin) return;

        const daftar = ambilPeserta();
        daftar.splice(indexSimpan, 1); // buang 1 data pada posisi tersebut
        simpanPeserta(daftar);

        tampilkanTabel();

        // Pilihan tim di formulir jadwal ikut diperbarui
        isiPilihanTim();
    }

    // Mengosongkan lalu mengisi ulang seluruh tabel.
    function tampilkanTabel() {
        participantTable.innerHTML = "";

        const daftar = ambilPeserta();

        daftar.forEach(function (peserta, index) {
            tambahBaris(peserta, index);
        });

        // Kalau belum ada tim sama sekali, tampilkan tulisan petunjuk
        if (daftar.length === 0) {
            const barisBelumAda = document.createElement("tr");
            const cellBelumAda = document.createElement("td");
            cellBelumAda.colSpan = 6;
            cellBelumAda.className = "kosong";
            cellBelumAda.textContent = "Belum ada tim yang mendaftar.";
            barisBelumAda.appendChild(cellBelumAda);
            participantTable.appendChild(barisBelumAda);
        }

        // Baris "tidak ditemukan" untuk pencarian (disembunyikan dulu)
        const barisKosong = document.createElement("tr");
        barisKosong.id = "barisKosong";
        barisKosong.style.display = "none";

        const cellKosong = document.createElement("td");
        cellKosong.colSpan = 6;
        cellKosong.className = "kosong";
        cellKosong.textContent = "Tim tidak ditemukan.";

        barisKosong.appendChild(cellKosong);
        participantTable.appendChild(barisKosong);

        // Kalau kolom pencarian sedang terisi, terapkan lagi filternya
        if (typeof jQuery !== "undefined") {
            $("#searchParticipant").trigger("keyup");
        }
    }

    tampilkanTabel();
}


// ======================================
// 4. FITUR PENCARIAN NAMA TIM DENGAN JQUERY
// ======================================

// Kode ini hanya jalan kalau jQuery dimuat (yaitu di peserta.html)
if (typeof jQuery !== "undefined") {

    $(document).ready(function () {

        $("#searchParticipant").on("keyup", function () {

            const kataKunci = $(this).val().toLowerCase().trim();
            let jumlahCocok = 0;

            const semuaBaris = $("#participantTable .baris-tim");

            semuaBaris.each(function () {

                // Ambil teks kolom PERTAMA saja = nama tim
                const namaTim = $(this).find("td").first().text().toLowerCase();
                const cocok = namaTim.indexOf(kataKunci) > -1;

                $(this).toggle(cocok);

                if (cocok) {
                    jumlahCocok++;
                }
            });

            // "Tidak ditemukan" hanya muncul kalau ADA tim tapi tidak ada yang cocok
            $("#barisKosong").toggle(semuaBaris.length > 0 && jumlahCocok === 0);
        });

    });

}


// ======================================
// 5. FORMULIR TAMBAH PERTANDINGAN (halaman peserta.html)
// ======================================

const scheduleForm = document.getElementById("scheduleForm");

// Membuat satu <option> lalu memasukkannya ke <select>
function tambahOpsi(selectElemen, nilai, teks) {
    const opsi = document.createElement("option");
    opsi.value = nilai;
    opsi.textContent = teks;
    selectElemen.appendChild(opsi);
}

// Mengatur isi formulir sesuai game yang dipilih:
// - belum pilih game  : semua bagian disembunyikan
// - Mobile Legends    : tampil dropdown Tim 1 & Tim 2
// - PUBG / Free Fire  : tampil Nama Ronde & daftar centang tim
// Aman dipanggil di halaman lain: kalau formnya tidak ada, langsung berhenti.
function isiPilihanTim() {
    const selectGame = document.getElementById("jadwalGame");
    const selectTimA = document.getElementById("timA");
    const selectTimB = document.getElementById("timB");
    const bagianHead = document.getElementById("bagianHead");
    const bagianRonde = document.getElementById("bagianRonde");
    const daftarCentang = document.getElementById("daftarTimCheckbox");

    if (!selectGame || !selectTimA || !selectTimB || !bagianHead || !bagianRonde || !daftarCentang) return;

    const game = selectGame.value;

    // Kosongkan dulu semuanya
    selectTimA.innerHTML = "";
    selectTimB.innerHTML = "";
    daftarCentang.innerHTML = "";
    bagianHead.hidden = true;
    bagianRonde.hidden = true;

    if (game === "") {
        return;
    }

    // Ambil hanya tim yang memilih game ini
    const timGame = ambilPeserta().filter(function (tim) {
        return tim.game === game;
    });

    if (adalahHeadToHead(game)) {
        // ----- Format 1 lawan 1 -----
        bagianHead.hidden = false;

        if (timGame.length === 0) {
            tambahOpsi(selectTimA, "", "Belum ada tim di game ini");
            tambahOpsi(selectTimB, "", "Belum ada tim di game ini");
            return;
        }

        tambahOpsi(selectTimA, "", "-- Pilih Tim 1 --");
        tambahOpsi(selectTimB, "", "-- Pilih Tim 2 --");

        timGame.forEach(function (tim) {
            tambahOpsi(selectTimA, tim.teamName, tim.teamName);
            tambahOpsi(selectTimB, tim.teamName, tim.teamName);
        });

    } else {
        // ----- Format ronde (banyak tim) -----
        bagianRonde.hidden = false;

        if (timGame.length === 0) {
            const p = document.createElement("p");
            p.className = "teks-redup";
            p.textContent = "Belum ada tim di game ini.";
            daftarCentang.appendChild(p);
            return;
        }

        timGame.forEach(function (tim) {
            const label = document.createElement("label");
            label.className = "item-centang";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = tim.teamName;

            label.appendChild(checkbox);
            label.appendChild(document.createTextNode(" " + tim.teamName));
            daftarCentang.appendChild(label);
        });
    }
}

if (scheduleForm) {

    const selectGame = document.getElementById("jadwalGame");

    // Setiap kali game diganti, isi formulir ikut berganti
    selectGame.addEventListener("change", function () {
        sembunyikanPesan();
        isiPilihanTim();
    });

    // Menyimpan pertandingan baru
    scheduleForm.addEventListener("submit", function (event) {

        event.preventDefault();
        sembunyikanPesan();

        // Pemeriksaan bawaan HTML (game, tanggal, waktu wajib diisi)
        if (!scheduleForm.checkValidity()) {
            scheduleForm.reportValidity();
            return;
        }

        const game = selectGame.value;
        const tanggal = document.getElementById("tanggalMain").value; // contoh: 2026-12-20
        const waktu = document.getElementById("waktuMain").value;     // contoh: 13:00

        // Data jadwal yang akan disimpan + daftar tim yang ikut (untuk cek bentrok)
        let jadwalBaru;
        let timIkut;

        if (adalahHeadToHead(game)) {

            // ----- Mobile Legends: Tim 1 vs Tim 2 -----
            const timA = document.getElementById("timA").value;
            const timB = document.getElementById("timB").value;

            if (timA === "" || timB === "") {
                tampilkanPesan("error", "Pilih Tim 1 dan Tim 2 terlebih dahulu.");
                return;
            }

            if (timA === timB) {
                tampilkanPesan("error", "Tim 1 dan Tim 2 tidak boleh sama.");
                return;
            }

            timIkut = [timA, timB];
            jadwalBaru = {
                game: game,
                format: "head",
                timA: timA,
                timB: timB,
                tanggal: tanggal,
                waktu: waktu
            };

        } else {

            // ----- PUBG / Free Fire: satu ronde, banyak tim -----
            const namaRonde = document.getElementById("namaRonde").value.trim();

            if (namaRonde === "") {
                tampilkanPesan("error", "Nama ronde wajib diisi, misalnya \"Ronde 1\".");
                return;
            }

            // Ambil semua checkbox yang dicentang
            const dicentang = document.querySelectorAll(
                '#daftarTimCheckbox input[type="checkbox"]:checked'
            );

            timIkut = [];
            dicentang.forEach(function (kotak) {
                timIkut.push(kotak.value);
            });

            if (timIkut.length < 2) {
                tampilkanPesan("error", "Centang minimal 2 tim untuk satu ronde.");
                return;
            }

            jadwalBaru = {
                game: game,
                format: "ronde",
                namaRonde: namaRonde,
                tim: timIkut,
                tanggal: tanggal,
                waktu: waktu
            };
        }

        const daftarJadwal = ambilJadwal();

        // Validasi bentrok: satu tim tidak boleh ada di dua sesi pada tanggal & jam yang sama
        const bentrok = daftarJadwal.some(function (j) {
            const jamSama = j.tanggal === tanggal && j.waktu === waktu;
            if (!jamSama) return false;

            const timLama = ambilTimJadwal(j);
            return timLama.some(function (nama) {
                return timIkut.includes(nama);
            });
        });

        if (bentrok) {
            tampilkanPesan("error", "Salah satu tim sudah punya pertandingan di tanggal dan jam yang sama.");
            return;
        }

        daftarJadwal.push(jadwalBaru);

        if (!simpanJadwal(daftarJadwal)) {
            tampilkanPesan("error", "Jadwal gagal disimpan. Pastikan browser mengizinkan penyimpanan.");
            return;
        }

        scheduleForm.reset();
        isiPilihanTim();
        tampilkanPesan("sukses", "Jadwal berhasil ditambahkan: " + judulJadwal(jadwalBaru) + ". Lihat di halaman Jadwal.");
    });

    // Isi awal formulir
    isiPilihanTim();
}


// ======================================
// 6. MENAMPILKAN & MENGHAPUS JADWAL (halaman jadwal.html)
// ======================================

const scheduleTable = document.getElementById("scheduleTable");

if (scheduleTable) {

    function hapusJadwal(indexAsli, teksPertandingan) {
        const yakin = confirm("Hapus pertandingan \"" + teksPertandingan + "\"?");
        if (!yakin) return;

        const daftarJadwal = ambilJadwal();
        daftarJadwal.splice(indexAsli, 1);
        simpanJadwal(daftarJadwal);

        tampilkanJadwal();
    }

    function tampilkanJadwal() {
        scheduleTable.innerHTML = "";

        const daftarJadwal = ambilJadwal();

        // Simpan nomor urut asli dulu, karena tabel akan diurutkan
        // dan nomor urut asli dibutuhkan untuk menghapus data yang benar.
        const jadwalUrut = daftarJadwal.map(function (j, index) {
            return { data: j, indexAsli: index };
        });

        // Urutkan dari yang paling awal (tanggal lalu jam)
        jadwalUrut.sort(function (a, b) {
            const waktuA = a.data.tanggal + " " + a.data.waktu;
            const waktuB = b.data.tanggal + " " + b.data.waktu;
            return waktuA.localeCompare(waktuB);
        });

        // Kalau belum ada jadwal, tampilkan tulisan petunjuk
        if (jadwalUrut.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
            cell.className = "kosong";
            cell.textContent = "Belum ada jadwal pertandingan. Jadwal ditambahkan lewat halaman Peserta.";
            row.appendChild(cell);
            scheduleTable.appendChild(row);
            return;
        }

        const sekarang = new Date();

        jadwalUrut.forEach(function (item) {

            const j = item.data;
            const judul = judulJadwal(j);

            // Status otomatis: kalau waktunya sudah lewat = Selesai
            const waktuMain = new Date(j.tanggal + "T" + j.waktu);
            const status = waktuMain < sekarang ? "Selesai" : "Upcoming";

            const row = document.createElement("tr");

            // Kolom 1: Game
            const cellGame = document.createElement("td");
            cellGame.textContent = j.game;
            row.appendChild(cellGame);

            // Kolom 2: Pertandingan
            const cellMain = document.createElement("td");
            cellMain.textContent = judul;

            // Untuk ronde, tampilkan nama semua tim di bawah judul
            if (Array.isArray(j.tim)) {
                const daftarNama = document.createElement("div");
                daftarNama.className = "daftar-tim-kecil";
                daftarNama.textContent = j.tim.join(", ");
                cellMain.appendChild(daftarNama);
            }
            row.appendChild(cellMain);

            // Kolom 3 & 4: Tanggal dan Waktu
            [formatTanggal(j.tanggal), j.waktu.replace(":", ".") + " WIB"].forEach(function (teks) {
                const cell = document.createElement("td");
                cell.textContent = teks;
                row.appendChild(cell);
            });

            // Kolom 5: Status (label)
            const cellStatus = document.createElement("td");
            const label = document.createElement("span");
            label.className = "status";
            label.textContent = status;
            cellStatus.appendChild(label);
            row.appendChild(cellStatus);

            // Kolom 6: Aksi (tombol hapus)
            const cellAksi = document.createElement("td");
            const tombolHapus = document.createElement("button");
            tombolHapus.type = "button";
            tombolHapus.className = "btn-hapus";
            tombolHapus.textContent = "Hapus";
            tombolHapus.addEventListener("click", function () {
                hapusJadwal(item.indexAsli, judul);
            });
            cellAksi.appendChild(tombolHapus);
            row.appendChild(cellAksi);

            scheduleTable.appendChild(row);
        });
    }

    tampilkanJadwal();
}
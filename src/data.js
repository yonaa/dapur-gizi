/* Dapur Raya: pustaka data demo. Semua fiktif: perusahaan katering, area, dapur, mitra, klien, orang, pemasok dan angka.
   Diacak dengan seed tetap, jadi setiap kali dibuka hasilnya sama. */
const ORG = { prov: 'Sela Raya', badan: 'Kalandra Boga' };
const TODAY = '2026-12-18'; // Jumat, hari kerja terakhir sebelum libur akhir tahun
const BATAS = 28000; // Rp per porsi, batas biaya demo
const JUAL = { Klinik: 36000, Kantor: 38000, Pabrik: 32000, Proyek: 34000, 'Rumah sakit': 42000 }; // Rp per porsi, harga kontrak
const rng = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const R = rng(20261218), pick = a => a[Math.floor(R() * a.length)], between = (a, b) => a + R() * (b - a), ri = (a, b) => Math.round(between(a, b));
const DAYS = (() => { const out = []; let d = new Date(TODAY + 'T00:00:00'); while (out.length < 20) { const w = d.getDay(); if (w && w < 6) out.unshift(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); d.setDate(d.getDate() - 1); } return out; })();

/* Wilayah: pulau fiktif yang dibangkitkan dari noise (tidak meniru tempat nyata). Koordinat peta 0..1000 x 0..750. */
const MW = 1000, MH = 750;
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + 1013; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, o = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); a *= .5; f *= 2.03; } return s; };
// tinggi: > 0 daratan, <= 0 laut
const elev = (x, y) => { const nx = (x - MW * .5) / (MW * .45), ny = (y - MH * .5) / (MH * .43), d = Math.sqrt(nx * nx + ny * ny); return fbm(x / 160 + 3, y / 160 + 7) * 1.1 + .8 - d * 1.15 - .5; };
const AREA = [
  { id: 'K1', n: 'Area Kota Sela', kec: ['Sela Barat', 'Sela Timur', 'Pantai Indah'], seed: [520, 560, 70] },
  { id: 'K2', n: 'Area Sela Hulu', kec: ['Hulu Damai', 'Batu Ampar', 'Simpang Tiga', 'Air Jernih'], seed: [650, 210, 0] },
  { id: 'K3', n: 'Area Muara Kemuning', kec: ['Muara Baru', 'Kemuning', 'Talang Indah'], seed: [300, 210, 0] },
  { id: 'K4', n: 'Area Bukit Damar', kec: ['Damar Jaya', 'Lubuk Sari', 'Tanjung Agung'], seed: [780, 430, 0] },
  { id: 'K5', n: 'Area Teluk Seruni', kec: ['Seruni', 'Pasar Lama', 'Kuala Rapat'], seed: [210, 470, 0] },
  { id: 'K6', n: 'Area Lembah Arum', kec: ['Arum Sari', 'Padang Lestari', 'Rantau Panjang'], seed: [470, 380, 0] },
];
// indeks area (1..6) di titik x,y; 0 = laut. Batas dibengkokkan noise agar tampak alami.
const areaIdx = (x, y) => { if (elev(x, y) <= 0) return 0; const wx = x + (fbm(x / 110 + 40, y / 110) - .5) * 150, wy = y + (fbm(x / 110, y / 110 + 40) - .5) * 150; let best = 0, bd = 1e9; AREA.forEach((k, i) => { const d = Math.hypot(wx - k.seed[0], wy - k.seed[1]) + k.seed[2]; if (d < bd) { bd = d; best = i + 1; } }); return best; };
const RP = rng(7); // posisi di peta memakai acakan tersendiri agar data lain tidak berubah
const placeIn = (kid, cx, cy, r) => { const want = AREA.findIndex(k => k.id === kid) + 1; for (let t = 0; t < 400; t++) { const x = cx + (RP() - .5) * 2 * r, y = cy + (RP() - .5) * 2 * r; if (areaIdx(x, y) === want && elev(x, y) > .04) return [x, y]; } return [cx, cy]; };
const KB = id => AREA.find(k => k.id === id);

const DEPAN = ['Ahmad', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fitri', 'Gilang', 'Hendra', 'Indah', 'Joko', 'Kurnia', 'Lestari', 'Maya', 'Nur', 'Okta', 'Putri', 'Rahmat', 'Sari', 'Tono', 'Umi', 'Vera', 'Wawan', 'Yuni', 'Zainal', 'Agus', 'Rina', 'Fajar', 'Siti', 'Dimas', 'Ratna'];
const BELAKANG = ['Saputra', 'Lestari', 'Wijaya', 'Pratama', 'Anggraini', 'Nugroho', 'Hidayat', 'Permata', 'Kusuma', 'Santoso', 'Rahayu', 'Siregar', 'Halim', 'Maulana', 'Utami', 'Firmansyah', 'Puspita', 'Gunawan', 'Wulandari', 'Hakim'];
const orang = () => pick(DEPAN) + ' ' + pick(BELAKANG);
const MITRA = ['Mitra Nusa Boga', 'Mitra Harapan Rasa', 'Mitra Cahaya Pangan', 'Mitra Sajian Sehat', 'Mitra Insan Kuliner', 'Mitra Bumi Lestari'].map((n, i) => ({ id: 'Y' + (i + 1), n, ketua: orang() }));

/* Dapur */
const DAPUR = [];
AREA.forEach(k => { const n = k.id === 'K1' ? 3 : k.id === 'K6' ? 3 : 4; for (let i = 0; i < n; i++) { const kec = k.kec[i % k.kec.length], cap = pick([1200, 1800, 2400, 2800, 4000]);
  DAPUR.push({ id: 'S' + String(DAPUR.length + 1).padStart(2, '0'), n: 'Dapur ' + kec + (i >= k.kec.length ? ' 2' : ''), area: k.id, kec, mit: MITRA[DAPUR.length % MITRA.length].id, cap,
    kepala: orang(), gizi: orang(), akuntan: orang(), masak: orang(), mulai: `2025-${String(ri(3, 11)).padStart(2, '0')}-${String(ri(1, 28)).padStart(2, '0')}`,
    staf: { 'Juru masak': ri(8, 12), 'Asisten dapur': ri(10, 16), 'Porsioning': ri(6, 10), 'Pencuci alat': ri(4, 6), 'Driver': ri(3, 5), 'Gudang': 2, 'Admin': 1 } }); } });
DAPUR.forEach(s => { const k = KB(s.area); [s.x, s.y] = placeIn(s.area, k.seed[0], k.seed[1], k.id === 'K1' ? 60 : 120); });
DAPUR[DAPUR.length - 2].persiapan = true; // satu dapur belum beroperasi
const SP = id => DAPUR.find(s => s.id === id);

/* Klien katering per segmen */
const NAMA = ['Arta Prima', 'Bina Karsa', 'Cakra Niaga', 'Delta Jaya', 'Eka Mandiri', 'Graha Utama', 'Karya Sentosa', 'Lintas Usaha', 'Mega Persada', 'Panca Logam', 'Sumber Abadi', 'Tunas Industri'];
const SEGMEN = { Klinik: [40, 120], Kantor: [80, 420], Pabrik: [240, 800], Proyek: [120, 480], 'Rumah sakit': [90, 280] };
const KLIEN = [];
DAPUR.filter(s => !s.persiapan).forEach(s => { let tot = 0; const target = s.cap * between(.82, .98); let n = 0;
  while (tot < target && n < 12) { const j = n === 0 ? 'Rumah sakit' : pick(['Kantor', 'Kantor', 'Kantor', 'Pabrik', 'Pabrik', 'Klinik', 'Proyek']), porsi = Math.min(ri(...SEGMEN[j]), Math.round(target - tot) + 40); if (porsi < 30) break;
    const no = ri(1, 60), kec = s.kec, nm = j === 'Rumah sakit' ? `RS Melati ${s.n.replace('Dapur ', '')}` : `${j} ${NAMA[(no + n) % NAMA.length]} ${kec}`;
    KLIEN.push({ id: 'SK' + String(KLIEN.length + 1).padStart(3, '0'), n: nm, j, dapur: s.id, area: s.area, porsi, jarak: +between(1.2, 14).toFixed(1), alergi: R() < .55 ? ri(1, 9) : 0, pic: orang() }); tot += porsi; n++; } });
KLIEN.forEach(x => { const s = SP(x.dapur); [x.x, x.y] = placeIn(x.area, s.x, s.y, 8 + x.jarak * 2.6); });
const SK = id => KLIEN.find(x => x.id === id);
const penerima = sid => KLIEN.filter(x => x.dapur === sid).reduce((a, x) => a + x.porsi, 0);

/* Standar gizi per sekali makan (sekitar 30–35% kebutuhan harian, disederhanakan) */
const TARGET = { Klinik: { e: 450, p: 14 }, Kantor: { e: 550, p: 15 }, Pabrik: { e: 700, p: 20 }, Proyek: { e: 750, p: 22 }, 'Rumah sakit': { e: 600, p: 18 } };

/* Bahan pangan: harga kontrak dan survei pasar per area */
const BAHAN = [
  ['beras', 'Beras medium', 'kg', 13500, 'Karbohidrat'], ['ayam', 'Daging ayam ras', 'kg', 36000, 'Protein hewani'], ['telur', 'Telur ayam', 'kg', 28000, 'Protein hewani'], ['ikan', 'Ikan tongkol segar', 'kg', 32000, 'Protein hewani'],
  ['tempe', 'Tempe', 'kg', 14000, 'Protein nabati'], ['tahu', 'Tahu', 'kg', 12000, 'Protein nabati'], ['bayam', 'Bayam', 'ikat', 3000, 'Sayur'], ['wortel', 'Wortel', 'kg', 14000, 'Sayur'], ['kangkung', 'Kangkung', 'ikat', 2500, 'Sayur'],
  ['pisang', 'Pisang', 'sisir', 15000, 'Buah'], ['jeruk', 'Jeruk lokal', 'kg', 18000, 'Buah'], ['susu', 'Susu UHT 125 ml', 'kotak', 3500, 'Susu'], ['minyak', 'Minyak goreng', 'liter', 17500, 'Bumbu & minyak'], ['bawang', 'Bawang merah', 'kg', 38000, 'Bumbu & minyak'],
].map(([id, n, sat, kontrak, kat]) => ({ id, n, sat, kontrak, kat, survei: Object.fromEntries(AREA.map(k => [k.id, Math.round(kontrak * between(.9, 1.18) / 100) * 100])) }));
const BH = id => BAHAN.find(b => b.id === id);

/* Menu: dua minggu bergilir. Nilai gizi untuk porsi kantor; segmen lain diskalakan. */
const MENU = [
  ['Nasi, ayam goreng lengkuas, tumis wortel buncis, pisang', 590, 21, 'ayam'], ['Nasi, telur balado, sayur bayam, jeruk', 560, 17, 'telur'], ['Nasi, ikan tongkol bumbu kuning, tumis kangkung, susu', 610, 23, 'ikan'],
  ['Nasi, tempe goreng dan tahu bacem, sayur sop, pisang', 540, 16, 'tempe'], ['Nasi, ayam suwir kecap, capcay, jeruk, susu', 620, 22, 'ayam'], ['Nasi kuning, telur dadar iris, tempe orek, timun', 575, 18, 'telur'],
  ['Nasi, ikan goreng sambal tomat, sayur asem, pisang', 600, 22, 'ikan'], ['Nasi, semur ayam, tumis sawi, jeruk', 595, 21, 'ayam'], ['Nasi, pepes tahu, sup bakso ayam, semangka', 530, 15, 'tahu'], ['Nasi, rendang telur, sayur lodeh, susu', 615, 19, 'telur'],
].map(([n, e, p, lauk], i) => ({ id: 'M' + (i + 1), n, e, p, lauk, alergen: lauk === 'ikan' ? 'ikan' : lauk === 'telur' ? 'telur' : lauk === 'tahu' || lauk === 'tempe' ? 'kedelai' : '' }));
const menuHari = d => MENU[DAYS.indexOf(d) % MENU.length] || MENU[0];

/* Operasi harian per dapur, 20 hari kerja terakhir */
const OPS = {};
DAPUR.forEach(s => { if (s.persiapan) return; const p = penerima(s.id), q = between(.6, 1); // q = mutu manajemen dapur
  s.mutu = q;
  OPS[s.id] = DAYS.map((d, i) => { const rencana = p, prod = Math.round(p * between(.985, 1.01)), kirim = Math.min(prod, Math.round(p * between(.97, 1) + (q > .8 ? p * .01 : 0)));
    const tolak = +(between(.5, 4.5) * (1.4 - q)).toFixed(1), tepat = Math.min(100, Math.round(between(93, 100) - (1 - q) * 22 * R()));
    const bahan = Math.round(between(15200, 17900) / 50) * 50, ops = Math.round(between(4300, 5600) / 50) * 50, honor = Math.round(between(2500, 3200) / 50) * 50, dist = Math.round(between(1000, 1600) / 50) * 50;
    return { d, rencana, prod, kirim, tolak, tepat, gizi: Math.round(between(88, 108) * (.9 + q * .12)), kp: Math.round(between(70, 98) * (.75 + q * .25)), biaya: { bahan, ops, honor, dist }, qc: R() < .04 + (1 - q) * .1 ? 'Gagal' : 'Lulus', menu: menuHari(d).id };
  }); });

/* Pengiriman hari ini per klien */
const KIRIM = [];
DAPUR.filter(s => !s.persiapan).forEach(s => { const drivers = Array.from({ length: s.staf.Driver }, orang);
  KLIEN.filter(x => x.dapur === s.id).forEach((x, i) => { const berangkat = 9 * 60 + 20 + i * 9 + ri(0, 12), tempuh = Math.round(x.jarak * 2.6 + between(4, 14) + (s.mutu < .7 && R() < .35 ? ri(20, 55) : 0)), tiba = berangkat + tempuh;
    const terima = R() < .08 ? x.porsi - ri(5, 25) : x.porsi, suhu = +(between(62.5, 73) - tempuh * .09).toFixed(1);
    const status = tiba > 11 * 60 + 30 ? 'Terlambat' : 'Tepat waktu';
    KIRIM.push({ id: 'KR' + String(KIRIM.length + 1).padStart(3, '0'), dapur: s.id, sk: x.id, driver: drivers[i % drivers.length], berangkat, tiba, rencana: x.porsi, terima, suhu, status, bast: R() < .82 ? 'Ditandatangani' : 'Belum' }); }); });
const jam = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');

/* Pemasok dan pesanan pembelian */
const PEMASOK = [
  ['Koperasi Tani Makmur', 'Koperasi', ['beras', 'bayam', 'kangkung', 'wortel']], ['UD Sumber Protein', 'UMKM', ['ayam', 'telur']], ['CV Laut Biru', 'UMKM', ['ikan']], ['Pengrajin Tempe Arum', 'UMKM', ['tempe', 'tahu']],
  ['CV Kebun Sejahtera', 'UMKM', ['pisang', 'jeruk', 'bayam']], ['PT Distribusi Raya', 'Distributor', ['susu', 'minyak', 'beras']], ['Kelompok Wanita Tani Melati', 'UMKM', ['kangkung', 'bayam', 'bawang']], ['UD Bumbu Nusantara', 'UMKM', ['bawang', 'minyak']],
].map(([n, jenis, bahan], i) => ({ id: 'P' + (i + 1), n, jenis, bahan, area: AREA[i % AREA.length].id, nilai: Math.round(between(.8, 4) * 10) / 10, tepat: ri(82, 99), mutu: +(between(3.6, 4.9)).toFixed(1) }));
const PM = id => PEMASOK.find(p => p.id === id);
const PO = [];
DAPUR.filter(s => !s.persiapan).forEach(s => { for (let i = 0; i < 4; i++) { const pm = PEMASOK[(DAPUR.indexOf(s) + i * 3) % PEMASOK.length], b = BH(pick(pm.bahan)), qty = ri(40, 400), harga = Math.round(b.kontrak * between(.92, 1.16) / 100) * 100;
  const st = i === 0 ? pick(['Menunggu persetujuan', 'Menunggu persetujuan', 'Disetujui']) : pick(['Disetujui', 'Dikirim', 'Diterima', 'Diterima', 'Diterima']);
  PO.push({ id: 'PO-' + String(1201 + PO.length), dapur: s.id, pm: pm.id, b: b.id, qty, harga, tgl: DAYS[DAYS.length - 1 - i * 2], st }); } });

/* Insiden */
const JENIS = { telat: ['Keterlambatan pengiriman', 'Sedang'], kurang: ['Kekurangan porsi', 'Sedang'], alergi: ['Reaksi alergi', 'Tinggi'], mutu: ['Mutu rasa atau bau', 'Rendah'], kebersihan: ['Kebersihan dapur', 'Sedang'], keracunan: ['Dugaan keracunan pangan', 'Kritis'], suhu: ['Suhu makanan rendah', 'Rendah'] };
const INSIDEN = [];
for (let i = 0; i < 34; i++) { const s = pick(DAPUR.filter(x => !x.persiapan && (x.mutu < .85 || R() < .4))), sks = KLIEN.filter(x => x.dapur === s.id), sk = pick(sks), j = i === 5 ? 'keracunan' : pick(['telat', 'telat', 'telat', 'kurang', 'kurang', 'mutu', 'mutu', 'suhu', 'alergi', 'kebersihan']);
  const d = DAYS[Math.min(DAYS.length - 1, Math.floor(i * DAYS.length / 34 + R() * 2))], umur = DAYS.length - 1 - DAYS.indexOf(d);
  const st = umur > 6 ? 'Selesai' : umur > 2 ? pick(['Selesai', 'Ditangani']) : pick(['Dilaporkan', 'Ditangani']);
  const det = { telat: `Makanan tiba ${ri(25, 70)} menit setelah jadwal makan.`, kurang: `${ri(6, 30)} porsi kurang dari jumlah yang dipesan.`, mutu: 'Pelanggan mengeluhkan sayur berbau asam; sisa makanan tinggi.', suhu: `Suhu saat tiba ${between(42, 52).toFixed(0)}°C, di bawah batas 60°C.`, alergi: `${ri(1, 3)} orang gatal-gatal setelah makan; menu mengandung ${menuHari(d).alergen || 'kacang'}.`, kebersihan: 'Inspeksi menemukan saluran air dapur tersumbat dan lalat di area porsioning.', keracunan: `${ri(9, 16)} orang mual dan pusing sekitar 2 jam setelah makan. Sampel makanan dikirim ke laboratorium.` }[j];
  INSIDEN.push({ id: 'IN-' + String(301 + i), j, sev: JENIS[j][1], dapur: s.id, sk: sk.id, d, st, det, pelapor: sk.pic, log: [{ d, t: 'Dilaporkan oleh ' + sk.pic }].concat(st !== 'Dilaporkan' ? [{ d: DAYS[Math.min(DAYS.length - 1, DAYS.indexOf(d) + 1)], t: 'Ditangani oleh ' + s.kepala }] : [], st === 'Selesai' ? [{ d: DAYS[Math.min(DAYS.length - 1, DAYS.indexOf(d) + 2)], t: 'Selesai: ' + { telat: 'rute driver diubah, berangkat 20 menit lebih awal', kurang: 'porsi cadangan 2% ditambahkan', mutu: 'resep sayur diganti, waktu masak dipersingkat', suhu: 'wadah termal ditambah', alergi: 'daftar alergi klien diperbarui, menu pengganti disiapkan', kebersihan: 'saluran diperbaiki, jadwal sanitasi harian', keracunan: 'hasil lab negatif bakteri patogen; SOP penyimpanan diperketat' }[j] }] : []) }); }

/* Dokumen untuk diverifikasi */
const DOK = [];
DAPUR.filter(s => !s.persiapan).forEach((s, i) => [['BAST pengiriman mingguan', 'Logistik'], ['Laporan biaya dapur', 'Keuangan'], ['Rekap absensi petugas', 'SDM'], ['Laporan uji organoleptik', 'Mutu']].forEach(([n, kat], j) => {
  const st = (i + j) % 5 === 0 ? 'Dikembalikan' : (i + j) % 3 === 0 ? 'Menunggu' : (i * j) % 4 === 1 ? 'Menunggu' : 'Terverifikasi';
  DOK.push({ id: 'DK-' + String(501 + DOK.length), dapur: s.id, n, kat, periode: '7–11 Des 2026', st, nilai: kat === 'Keuangan' ? Math.round(penerima(s.id) * 5 * between(25000, 27500)) : null, catatan: st === 'Dikembalikan' ? pick(['Tanda tangan penanggung jawab klien belum lengkap.', 'Nota pembelian ayam tanggal 9 Des tidak terlampir.', 'Jumlah porsi tidak sama dengan BAST.']) : '' }); }));

/* Dana operasional per dapur, per termin 10 hari kerja */
const ANGGARAN = DAPUR.filter(s => !s.persiapan).map(s => { const p = penerima(s.id), anggaran = p * 20 * BATAS, real = OPS[s.id].reduce((a, o) => a + o.kirim * (o.biaya.bahan + o.biaya.ops + o.biaya.honor + o.biaya.dist), 0);
  return { dapur: s.id, anggaran, real, cair: Math.round(anggaran * .5), termin: [{ n: 'Termin 1 (23 Nov–5 Des)', nilai: Math.round(anggaran / 2), st: 'Dikirim ke dapur' }, { n: 'Termin 2 (8–18 Des)', nilai: Math.round(anggaran / 2), st: (DAPUR.indexOf(s) % 4 === 0) ? 'Menunggu verifikasi' : 'Diproses' }] }; });

/* Peran pengguna dan ruang lingkupnya */
const ROLES = {
  direktur: { n: 'Direktur operasional', orang: orang(), scope: 'prov' },
  manajer: { n: 'Manajer area', orang: orang(), scope: 'area', area: 'K2' },
  keuangan: { n: 'Pengendali keuangan area', orang: orang(), scope: 'area', area: 'K2' },
  mitra: { n: 'Mitra dapur', orang: MITRA[1].ketua, scope: 'yay', mit: 'Y2' },
  kepala: { n: 'Kepala dapur', orang: DAPUR[4].kepala, scope: 'dapur', dapur: DAPUR[4].id },
  gizi: { n: 'Ahli gizi', orang: DAPUR[4].gizi, scope: 'dapur', dapur: DAPUR[4].id },
  akuntan: { n: 'Akuntan dapur', orang: DAPUR[4].akuntan, scope: 'dapur', dapur: DAPUR[4].id },
  masak: { n: 'Kepala juru masak', orang: DAPUR[4].masak, scope: 'dapur', dapur: DAPUR[4].id },
};

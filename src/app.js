{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const nf = (v, d = 0) => (+v).toLocaleString(BHS === 'en' ? 'en-US' : 'id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
const rp = v => BHS === 'en' ? 'Rp' + (v >= 1e9 ? nf(v / 1e9, 2) + ' billion' : v >= 1e6 ? nf(v / 1e6, 1) + ' million' : nf(v)) : 'Rp ' + (v >= 1e9 ? nf(v / 1e9, 2) + ' M' : v >= 1e6 ? nf(v / 1e6, 1) + ' jt' : nf(v));
const BLN_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], HARI_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const tgl = d => { const x = new Date(d + 'T00:00:00'); return `${x.getDate()} ${(BHS === 'en' ? BLN_EN : BLN)[x.getMonth()]}`; }, namaHari = i => (BHS === 'en' ? HARI_EN : HARI)[i], hari = d => namaHari(new Date(d + 'T00:00:00').getDay());
const pct = (a, b) => b ? a / b * 100 : 0;

/* ---------- state ---------- */
const KEY = 'dapur-raya-v1';
const fresh = () => ({ v: 1, theme: '', role: 'direktur', area: '', dapur: '', insF: 'open', kf: 'masalah', jen: 'all', q: '', dokF: 'Menunggu', ins: {}, po: {}, dok: {}, bast: {}, baru: [] });
let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!(S && S.v === 1 && ROLES[S.role] && typeof S.ins === 'object' && Array.isArray(S.baru))) S = fresh();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
let pop = null, undoSnap = null;
const role = () => ROLES[S.role];

/* ---------- scope: role decides what you may see, the breadcrumb narrows it ---------- */
const lockArea = () => role().area || (role().dapur ? SP(role().dapur).area : '');
const fixScope = () => { const r = role(); if (S.area && !KB(S.area)) S.area = ''; if (r.dapur) { S.dapur = r.dapur; S.area = SP(r.dapur).area; } else if (r.area) { S.area = r.area; if (S.dapur && SP(S.dapur).area !== r.area) S.dapur = ''; } else if (r.mit) { if (S.dapur && SP(S.dapur).mit !== r.mit) S.dapur = ''; } if (S.dapur && !SP(S.dapur)) S.dapur = ''; };
const inScope = () => DAPUR.filter(s => (!role().mit || s.mit === role().mit) && (!S.area || s.area === S.area) && (!S.dapur || s.id === S.dapur));
const ids = () => new Set(inScope().map(s => s.id));
const scopeName = () => S.dapur ? SP(S.dapur).n : S.area ? KB(S.area).n : role().mit ? MITRA.find(y => y.id === role().mit).n : ORG.prov;

/* ---------- live records (seed + what the user changed) ---------- */
const insiden = () => INSIDEN.concat(S.baru).map(x => ({ ...x, ...(S.ins[x.id] || {}), log: x.log.concat((S.ins[x.id] || {}).log2 || []) }));
const po = () => PO.map(x => ({ ...x, st: S.po[x.id] || x.st }));
const dok = () => DOK.map(x => ({ ...x, ...(S.dok[x.id] || {}) }));
const kirim = () => KIRIM.map(x => ({ ...x, bast: S.bast[x.id] ? 'Ditandatangani' : x.bast }));

/* ---------- vocabulary: icon + word + colour ---------- */
const badge = (t, c, ic) => `<span class="badge st-${c}"><b class="bi" aria-hidden="true">${ic}</b>${esc(t)}</span>`;
const SEV = { Kritis: ['red', '!!'], Tinggi: ['red', '!'], Sedang: ['orange', '!'], Rendah: ['grey', '·'] };
const STI = { Dilaporkan: ['orange', '○'], Ditangani: ['blue', '◐'], Selesai: ['green', '✓'] };
const STD = { Menunggu: ['orange', '○'], Terverifikasi: ['green', '✓'], Dikembalikan: ['red', '↩'] };
const STP = { 'Menunggu persetujuan': ['orange', '○'], Disetujui: ['blue', '✓'], Dikirim: ['indigo', '→'], Diterima: ['green', '✓'], Ditolak: ['red', '✕'] };
const health = s => { if (s.persiapan) return ['Persiapan', 'grey', '‖']; const o = OPS[s.id].at(-1), open = insiden().filter(i => i.dapur === s.id && i.st !== 'Selesai');
  if (open.some(i => i.sev === 'Kritis' || i.sev === 'Tinggi') || o.qc === 'Gagal') return ['Kritis', 'red', '✕'];
  if (open.length || o.tepat < 90 || o.tolak > 3) return ['Perlu perhatian', 'orange', '!']; return ['Operasional', 'green', '●']; };
const spLk = id => `<button class="lk" data-sp="${id}">${esc(SP(id).n)}</button>`;
const skLk = id => `<button class="lk" data-sk="${id}">${esc(SK(id).n)}</button>`;
const can = a => ({ selesai: ['kepala', 'manajer', 'direktur'], po: ['kepala', 'mitra'], verif: ['keuangan', 'manajer'], bast: ['kepala'], lapor: ['kepala', 'gizi', 'masak', 'manajer', 'direktur'] }[a] || []).includes(S.role);
const why = a => ({ selesai: 'Hanya kepala dapur, manajer area atau direktur', po: 'Hanya kepala dapur atau mitra', verif: 'Hanya pengendali keuangan atau manajer area', bast: 'Hanya kepala dapur', lapor: 'Peran ini tidak melapor insiden' }[a]);
const act = (a, attrs, label, cls = 'btn sm') => can(a) ? `<button class="${cls}" ${attrs}>${label}</button>` : `<button class="${cls}" disabled title="${why(a)}">${label}</button>`;

/* ---------- helpers ---------- */
let tT;
const toast = (msg, undo) => { const el = $('#toast'); el.hidden = false; el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button class="link" id="undo">Batalkan</button>' : ''}`; if (undo) $('#undo').onclick = () => { if (undoSnap) S = JSON.parse(undoSnap); undoSnap = null; save(); el.hidden = true; if ($('#dlg').open) $('#dlg').close(); safe(); }; clearTimeout(tT); tT = setTimeout(() => el.hidden = true, 6000); };
const snap = () => { undoSnap = JSON.stringify(S); };
const dlg = html => { const d = $('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); };
const closeX = '<button type="button" class="ghost" data-x aria-label="Tutup">✕</button>';
const applyTheme = () => { const th = S.theme || document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); document.body.classList.toggle('light', th === 'light'); };
const demo = `<p class="demo">Data demo. ${esc(ORG.badan)}, area, dapur, mitra, klien, pemasok, nama orang dan semua angka adalah fiktif. Peta adalah pulau fiktif yang dibangkitkan, bukan wilayah sebenarnya.</p>`;
const TABS = [['ringkasan', 'Ringkasan'], ['insiden', 'Insiden'], ['pengiriman', 'Pengiriman'], ['produksi', 'Produksi & QC'], ['menu', 'Menu & Gizi'], ['pasokan', 'Pasokan'], ['klien', 'Klien'], ['keuangan', 'Keuangan'], ['verifikasi', 'Verifikasi']];
const route = () => { const r = location.hash.slice(1); return TABS.some(t => t[0] === r) ? r : 'ringkasan'; };
const garis = (id, label, vals, fmt, { good = 1, batas, nm, ...o } = {}) => ribbon({ id, label: tx(label), good, height: 180, loc: BHS, vs: tx('dibanding'), prev: tx('hari sebelumnya'), fmt, data: vals.map((v, i) => ({ l: tgl(DAYS[i]), v })), ref: batas == null ? null : { n: tx(nm), v: vals.map(() => batas) }, ...o, unit: tx(o.unit) });
const tile = (l, v, sub, href, tone = '') => `<a class="kpi ${tone}" href="#${href}"><span class="l">${l}</span><span class="v">${v}</span><span class="x">${sub}</span></a>`;
const trend = (now, before, good = 1, unit = '%') => { const d = now - before; if (Math.abs(d) < .05) return '<span class="muted">sama dengan pekan lalu</span>'; const ok = good ? d > 0 : d < 0; return `<span class="delta ${ok ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${nf(Math.abs(d), 1)}${unit}</span> <span class="muted">vs pekan lalu</span>`; };

/* ---------- shell ---------- */
const shell = () => { applyDens();
  const r = role(), lk = lockArea(), areas = r.mit ? [...new Set(DAPUR.filter(s => s.mit === r.mit).map(s => s.area))] : AREA.map(k => k.id);
  const sp = DAPUR.filter(s => (!r.mit || s.mit === r.mit) && (!S.area || s.area === S.area));
  const crumbs = `<nav class="crumb" aria-label="Wilayah"><button class="lk" data-area="" ${lk ? 'disabled' : ''}>${esc(ORG.prov)}</button>
    <span class="muted">›</span><div class="ddw"><button class="dd sm" data-pop="area" aria-haspopup="true" aria-expanded="${pop === 'area'}" ${lk ? 'disabled' : ''}>${S.area ? esc(KB(S.area).n) : 'Semua area'} ${lk ? '' : CHEV}</button>${pop === 'area' ? `<div class="pop" role="menu"><button role="menuitemradio" aria-checked="${!S.area}" data-area="">Semua area</button>${areas.map(k => `<button role="menuitemradio" aria-checked="${S.area === k}" data-area="${k}">${esc(KB(k).n)}</button>`).join('')}</div>` : ''}</div>
    <span class="muted">›</span><div class="ddw"><button class="dd sm" data-pop="sp" aria-haspopup="true" aria-expanded="${pop === 'sp'}" ${r.dapur ? 'disabled' : ''}>${S.dapur ? esc(SP(S.dapur).n) : 'Semua dapur'} ${r.dapur ? '' : CHEV}</button>${pop === 'sp' ? `<div class="pop" role="menu" style="max-height:340px;overflow:auto"><button role="menuitemradio" aria-checked="${!S.dapur}" data-dapur="">Semua dapur</button>${sp.map(s => `<button role="menuitemradio" aria-checked="${S.dapur === s.id}" data-dapur="${s.id}">${esc(s.n)}<small>${esc(KB(s.area).n)}</small></button>`).join('')}</div>` : ''}</div></nav>`;
  $('#top').innerHTML = `<a class="logo" href="#ringkasan" style="text-decoration:none"><b></b>Dapur Raya <small class="dsk">${esc(ORG.badan)}</small></a><span class="sp"></span>
  <span class="s muted dsk">Data per <b class="strong">${hari(TODAY)}, ${tgl(TODAY)} 2026</b></span>
  <div class="sg bhs" role="group" aria-label="Bahasa / Language">${['en', 'id'].map(b => `<button type="button" data-bhs="${b}" lang="${b}" aria-label="${b === 'en' ? 'English' : 'Bahasa Indonesia'}" aria-pressed="${BHS === b}">${b.toUpperCase()}</button>`).join('')}</div>
  <div class="ddw"><button class="dd" data-pop="role" aria-label="${esc(r.orang)}, ${esc(r.n)}" aria-haspopup="true" aria-expanded="${pop === 'role'}"><span class="av">${esc(r.orang.split(' ').map(x => x[0]).join(''))}</span><span class="who"><b>${esc(r.orang)}</b><small>${esc(r.n)}</small></span> ${CHEV}</button>${pop === 'role' ? `<div class="pop" role="menu" style="min-width:290px"><div class="over" style="padding:8px 12px">Masuk sebagai (demo)</div>${Object.entries(ROLES).map(([k, x]) => `<button role="menuitemradio" aria-checked="${S.role === k}" data-role="${k}">${esc(x.n)}<small>${esc(x.orang)} · ${x.dapur ? esc(SP(x.dapur).n) : x.area ? esc(KB(x.area).n) : x.mit ? esc(MITRA.find(y => y.id === x.mit).n) : 'semua area'}</small></button>`).join('')}
    ${densMenu()}<div class="over" style="padding:6px 12px">Tema</div>${[['', 'Ikuti sistem'], ['dark', 'Gelap'], ['light', 'Terang']].map(([k, l]) => `<button role="menuitemradio" aria-checked="${S.theme === k}" data-theme="${k}">${l}</button>`).join('')}
    <div class="over" style="padding:6px 12px">Demo</div><button role="menuitem" data-act="reset">Atur ulang data demo<small>Bisa dibatalkan selama 6 detik</small></button></div>` : ''}</div>`;
  $('#sub').innerHTML = `${crumbs}<nav class="tabs2" aria-label="Modul">${TABS.map(([h, l]) => `<a href="#${h}" class="${route() === h ? 'on' : ''}" ${route() === h ? 'aria-current="page"' : ''}>${l}${h === 'insiden' ? (() => { const n = insiden().filter(i => ids().has(i.dapur) && i.st !== 'Selesai').length; return n ? ` <span class="cnt">${n}</span>` : ''; })() : h === 'verifikasi' ? (() => { const n = dok().filter(d => ids().has(d.dapur) && d.st === 'Menunggu').length; return n ? ` <span class="cnt">${n}</span>` : ''; })() : ''}</a>`).join('')}</nav>`;
};

/* ---------- Ringkasan ---------- */
const ringkasan = () => {
  const sp = inScope().filter(s => !s.persiapan), I = ids(), last = DAYS.length - 1;
  const day = i => sp.map(s => OPS[s.id][i]), sum = (arr, f) => arr.reduce((a, o) => a + f(o), 0), avg = (arr, f) => arr.length ? sum(arr, f) / arr.length : 0;
  const t = day(last), w = day(last - 5), kr = kirim().filter(k => I.has(k.dapur)), rec = sp.reduce((a, s) => a + penerima(s.id), 0);
  const open = insiden().filter(i => I.has(i.dapur) && i.st !== 'Selesai'), ang = ANGGARAN.filter(a => I.has(a.dapur)), sek = KLIEN.filter(x => I.has(x.dapur));
  const series = DAYS.map((d, i) => sum(day(i), o => o.kirim));
  const attn = [];
  sp.forEach(s => { const h = health(s), o = OPS[s.id][last]; if (h[0] === 'Operasional') return;
    const why = [o.qc === 'Gagal' && 'uji mutu hari ini gagal', o.tepat < 90 && `ketepatan kirim ${o.tepat}%`, o.tolak > 3 && `makanan dikembalikan ${nf(o.tolak, 1)}%`, ...insiden().filter(i => i.dapur === s.id && i.st !== 'Selesai').slice(0, 2).map(i => JENIS[i.j][0].toLowerCase() + ' (' + i.st.toLowerCase() + ')')].filter(Boolean);
    attn.push(`<li>${badge(...[h[0], h[1], h[2]])}<span>${spLk(s.id)} <span class="muted">${esc(why.join(' · '))}</span></span></li>`); });
  const map = `<div id="map" class="lmap" role="region" aria-label="Peta ${esc(ORG.prov)}"></div>`;
  return `<div class="title"><div><h1>Ringkasan ${esc(scopeName())}</h1><p class="muted">${sp.length} dapur beroperasi${inScope().length > sp.length ? `, ${inScope().length - sp.length} masih persiapan` : ''} · ${nf(sek.length)} klien · ${nf(rec)} porsi per hari</p></div></div>
  <div class="kpis">
    ${tile('Porsi terkirim hari ini', nf(sum(t, o => o.kirim)), `${nf(pct(sum(t, o => o.kirim), sum(t, o => o.rencana)), 1)}% dari rencana ${nf(sum(t, o => o.rencana))}`, 'pengiriman')}
    ${tile('Tiba tepat waktu', nf(pct(kr.filter(k => k.status === 'Tepat waktu').length, kr.length), 0) + '<small>%</small>', `${kr.filter(k => k.status === 'Terlambat').length} pengiriman terlambat dari ${kr.length}`, 'pengiriman')}
    ${tile('Pencapaian gizi', nf(avg(t, o => o.gizi), 0) + '<small>%</small>', trend(avg(t, o => o.gizi), avg(w, o => o.gizi)), 'menu')}
    ${tile('Skor keamanan pangan', nf(avg(t, o => o.kp), 0) + '<small>/100</small>', trend(avg(t, o => o.kp), avg(w, o => o.kp), 1, ''), 'produksi')}
    ${tile('Insiden terbuka', String(open.length), open.length ? Object.entries(SEV).map(([k]) => [k, open.filter(i => i.sev === k).length]).filter(x => x[1]).map(([k, n]) => `${n} ${k.toLowerCase()}`).join(' · ') : 'Tidak ada', 'insiden', open.some(i => i.sev === 'Kritis') ? 'bad' : '')}
    ${tile('Makanan dikembalikan', nf(avg(t, o => o.tolak), 1) + '<small>%</small>', trend(avg(t, o => o.tolak), avg(w, o => o.tolak), 0), 'klien')}
    ${tile('Biaya terpakai', nf(pct(sum(ang, a => a.real), sum(ang, a => a.anggaran)), 0) + '<small>%</small>', `${rp(sum(ang, a => a.real))} dari anggaran ${rp(sum(ang, a => a.anggaran))}`, 'keuangan')}
    ${tile('Biaya per porsi', rp(Math.round(avg(t, o => o.biaya.bahan + o.biaya.ops + o.biaya.honor + o.biaya.dist))), `batas ${rp(BATAS)}`, 'keuangan')}
  </div>
  <div class="g2 wide"><section class="card"><div class="head"><h2>Peta dapur</h2><div class="legend">${[['Operasional', 'green'], ['Perlu perhatian', 'orange'], ['Kritis', 'red'], ['Persiapan', 'grey']].map(([l, c]) => `<span><i class="sw h-${c}"></i>${l}</span>`).join('')}${S.area || S.dapur ? '<span><i class="sw sk"></i>Klien</span>' : ''}</div></div>${map}<p class="s muted">Ketuk wilayah untuk memilih area, ketuk titik untuk detail dapur. Pilih satu area untuk melihat klien dan rute kirim hari ini (merah: terlambat atau dingin).</p></section>
    <section class="card"><div class="head"><h2>Perlu perhatian</h2><span class="s muted">${attn.length} dapur</span></div>${attn.length ? `<ul class="find">${attn.join('')}</ul>` : '<p class="muted">Semua dapur di cakupan ini berjalan normal.</p>'}</section></div>
  <section class="card"><div class="head"><h2>Porsi terkirim per hari kerja</h2><span class="s muted">20 hari terakhir</span></div>${garis('porsi', 'Porsi terkirim per hari kerja', series, v => nf(v), { unit: 'porsi', good: null, min: 'auto', short: v => nf(Math.round(v / 100) / 10, 1) + (BHS === 'en' ? 'k' : ' rb') })}</section>
  <section class="card"><div class="head"><h2>Dapur di ${esc(scopeName())}</h2></div><table class="tbl stack"><thead><tr><th>Dapur</th><th>Status</th><th>Porsi/hari</th><th>Porsi hari ini</th><th>Tepat waktu</th><th>Gizi</th><th>Kembali</th></tr></thead><tbody>${inScope().map(s => { const h = health(s), o = s.persiapan ? null : OPS[s.id][last]; return `<tr><td>${spLk(s.id)}<div class="s muted">${esc(KB(s.area).n)} · ${esc(MITRA.find(y => y.id === s.mit).n)}</div></td><td>${badge(...h)}</td><td class="num">${o ? nf(penerima(s.id)) : '—'}</td><td class="num">${o ? nf(o.kirim) + ' / ' + nf(o.rencana) : '—'}</td><td class="num ${o && o.tepat < 90 ? 'warnt' : ''}">${o ? o.tepat + '%' : '—'}</td><td class="num">${o ? o.gizi + '%' : '—'}</td><td class="num ${o && o.tolak > 3 ? 'warnt' : ''}">${o ? nf(o.tolak, 1) + '%' : '—'}</td></tr>`; }).join('')}</tbody></table></section>${demo}`;
};

/* ---------- Insiden ---------- */
const insidenPage = () => {
  const I = ids(), all = insiden().filter(i => I.has(i.dapur)).sort((a, b) => b.d.localeCompare(a.d)), F = S.insF, list = all.filter(i => F === 'all' || (F === 'open' ? i.st !== 'Selesai' : i.st === F || i.sev === F));
  const n = k => all.filter(i => k === 'open' ? i.st !== 'Selesai' : i.st === k || i.sev === k).length;
  return `<div class="title"><div><h1>Insiden</h1><p class="muted">Laporan dari klien dan petugas di ${esc(scopeName())}, 20 hari kerja terakhir.</p></div>${act('lapor', 'data-act="lapor"', '+ Laporkan insiden', 'btn')}</div>
  <div class="chips" role="group">${[['open', 'Terbuka'], ['Dilaporkan', 'Baru dilaporkan'], ['Ditangani', 'Ditangani'], ['Selesai', 'Selesai'], ['Kritis', 'Kritis'], ['all', 'Semua']].map(([k, l]) => `<button class="chip" aria-pressed="${F === k}" data-insf="${k}">${l}<span class="n">${n(k === 'all' ? 'x' : k) || (k === 'all' ? all.length : 0)}</span></button>`).join('')}</div>
  <section class="card">${list.length ? `<table class="tbl stack"><thead><tr><th>Insiden</th><th>Tingkat</th><th>Status</th><th>Lokasi</th><th>Tanggal</th></tr></thead><tbody>${list.map(i => `<tr><td><button class="lk" data-in="${i.id}">${esc(JENIS[i.j][0])}</button><div class="s muted" data-en>${esc(i.id)} · ${esc(tx(i.det).slice(0, 70))}${tx(i.det).length > 70 ? '…' : ''}</div></td><td>${badge(i.sev, ...SEV[i.sev])}</td><td>${badge(i.st, ...STI[i.st])}</td><td>${skLk(i.sk)}<div class="s muted">${spLk(i.dapur)}</div></td><td class="num">${hari(i.d)}, ${tgl(i.d)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty"><p class="strong">Tidak ada insiden di filter ini.</p><button class="btn sm q" data-insf="all">Tampilkan semua</button></div>`}</section>${demo}`;
};
const insDlg = id => { const i = insiden().find(x => x.id === id), next = { Dilaporkan: ['Ditangani', 'Mulai tangani'], Ditangani: ['Selesai', 'Tandai selesai'] }[i.st];
  dlg(`<div class="head"><div><span class="over">${esc(i.id)} · ${hari(i.d)}, ${tgl(i.d)}</span><h2>${esc(JENIS[i.j][0])}</h2></div>${closeX}</div>
  <div class="row wrap">${badge(i.sev, ...SEV[i.sev])}${badge(i.st, ...STI[i.st])}</div><p>${esc(i.det)}</p>
  <dl class="dl"><dt>Klien</dt><dd>${skLk(i.sk)}</dd><dt>Dapur</dt><dd>${spLk(i.dapur)}</dd><dt>Pelapor</dt><dd>${esc(i.pelapor)}</dd><dt>Menu hari itu</dt><dd>${esc(menuHari(i.d).n)}</dd></dl>
  <h3>Riwayat</h3><ul class="tl">${i.log.map(l => `<li><span class="num">${tgl(l.d)}</span><span>${esc(l.t)}</span></li>`).join('')}</ul>
  ${next ? `<form class="col" data-form="ins" data-id="${i.id}" data-next="${next[0]}"><label class="field"><span>Catatan tindakan</span><textarea name="cat" rows="2" required placeholder="${next[0] === 'Selesai' ? 'Apa yang dilakukan agar tidak terulang?' : 'Siapa menangani, langkah pertama apa?'}"></textarea></label><div class="row">${act('selesai', 'type="submit"', next[1], 'btn')}<button type="button" class="btn q" data-x>Tutup</button></div></form>` : '<div class="row"><button type="button" class="btn q" data-x>Tutup</button></div>'}`); };
const laporDlg = () => { const sks = KLIEN.filter(x => ids().has(x.dapur));
  dlg(`<div class="head"><div><span class="over">Laporan baru</span><h2>Laporkan insiden</h2></div>${closeX}</div><form class="col" data-form="lapor">
  <label class="field"><span>Jenis</span><select name="j">${Object.entries(JENIS).map(([k, v]) => `<option value="${k}">${v[0]} (tingkat ${v[1].toLowerCase()})</option>`).join('')}</select></label>
  <label class="field"><span>Klien</span><select name="sk">${sks.map(x => `<option value="${x.id}">${esc(x.n)} · ${esc(SP(x.dapur).n)}</option>`).join('')}</select></label>
  <label class="field"><span>Apa yang terjadi</span><textarea name="det" rows="3" required></textarea></label>
  <div class="row"><button class="btn" type="submit">Kirim laporan</button><button type="button" class="btn q" data-x>Batal</button></div></form>`); };

/* ---------- Pengiriman ---------- */
const masalah = k => k.status === 'Terlambat' || k.suhu < 60 || k.terima < k.rencana || k.bast !== 'Ditandatangani';
const pengiriman = () => { const I = ids(), semua = kirim().filter(k => I.has(k.dapur)).sort((a, b) => a.tiba - b.tiba), list = semua.filter(k => S.kf === 'all' || masalah(k)), late = semua.filter(k => k.status === 'Terlambat'), dingin = semua.filter(k => k.suhu < 60), kurang = semua.filter(k => k.terima < k.rencana);
  const x0 = 9 * 60, x1 = 12 * 60, X = m => (m - x0) / (x1 - x0) * 100;
  return `<div class="title"><div><h1>Pengiriman hari ini</h1><p class="muted">${hari(TODAY)}, ${tgl(TODAY)}. Batas tiba 11:30, jam makan 12:00. Makanan harus tiba pada suhu 60°C atau lebih.</p></div></div>
  <div class="kpis">${tile('Pengiriman', String(semua.length), `${semua.filter(k => k.bast === 'Ditandatangani').length} BAST sudah ditandatangani`, 'pengiriman')}${tile('Terlambat', String(late.length), late.length ? 'tiba setelah 11:30' : 'semua tiba sebelum 11:30', 'pengiriman', late.length ? 'bad' : '')}${tile('Suhu di bawah 60°C', String(dingin.length), 'saat tiba di klien', 'pengiriman', dingin.length ? 'bad' : '')}${tile('Porsi kurang', String(kurang.length), kurang.length ? `${nf(kurang.reduce((a, k) => a + k.rencana - k.terima, 0))} porsi kurang` : 'semua porsi lengkap', 'pengiriman')}</div>
  <div class="chips" role="group"><button class="chip" aria-pressed="${S.kf === 'masalah'}" data-kf="masalah">Ada masalah<span class="n">${semua.filter(masalah).length}</span></button><button class="chip" aria-pressed="${S.kf === 'all'}" data-kf="all">Semua<span class="n">${semua.length}</span></button></div>
  ${list.length ? '' : '<div class="note ok"><span>Tidak ada pengiriman bermasalah di cakupan ini.</span></div>'}
  <section class="card"><div class="head"><h2>Perjalanan</h2><div class="legend"><span><i class="sw h-green"></i>tepat waktu</span><span><i class="sw h-red"></i>terlambat</span><span><i class="lsw"></i>batas 11:30</span></div></div>
  <div class="gantt"><div class="gx">${[9, 10, 11, 12].map(h => `<span style="left:${X(h * 60)}%">${h}:00</span>`).join('')}</div>${list.map(k => `<div class="gr"><span class="gl">${skLk(k.sk)}<small class="muted">${esc(SP(k.dapur).n)} · ${esc(k.driver)}</small></span><span class="gt"><i class="lim" style="left:${X(11.5 * 60)}%"></i><i class="trip ${k.status === 'Terlambat' ? 'late' : ''}" style="left:${X(k.berangkat)}%;width:${Math.max(1.5, X(k.tiba) - X(k.berangkat))}%" title="${jam(k.berangkat)}–${jam(k.tiba)}"></i></span><span class="gm num">${jam(k.tiba)} · <span class="${k.suhu < 60 ? 'warnt' : ''}">${nf(k.suhu, 1)}°C</span></span></div>`).join('')}</div></section>
  <section class="card"><table class="tbl stack"><thead><tr><th>Klien</th><th>Berangkat</th><th>Tiba</th><th>Suhu</th><th>Porsi diterima</th><th>Status</th><th>BAST</th></tr></thead><tbody>${list.map(k => `<tr><td>${skLk(k.sk)}<div class="s muted">${spLk(k.dapur)}</div></td><td class="num">${jam(k.berangkat)}</td><td class="num">${jam(k.tiba)}</td><td class="num ${k.suhu < 60 ? 'warnt' : ''}">${nf(k.suhu, 1)}°C</td><td class="num ${k.terima < k.rencana ? 'warnt' : ''}">${nf(k.terima)} / ${nf(k.rencana)}</td><td>${k.status === 'Terlambat' ? badge('Terlambat', 'red', '!') : badge('Tepat waktu', 'green', '✓')}</td><td>${k.bast === 'Ditandatangani' ? badge('Ditandatangani', 'green', '✓') : act('bast', `data-bast="${k.id}"`, 'Tandai ditandatangani', 'btn sm q')}</td></tr>`).join('')}</tbody></table></section>${demo}`; };

/* ---------- Produksi & QC ---------- */
const KUNCI = ['Menjaga kebersihan', 'Memisahkan bahan mentah dan matang', 'Memasak dengan benar', 'Menjaga suhu aman', 'Air dan bahan baku aman'];
const produksi = () => { const sp = inScope().filter(s => !s.persiapan), last = DAYS.length - 1;
  if (S.dapur && !SP(S.dapur).persiapan) { const s = SP(S.dapur), o = OPS[s.id][last], R2 = rng(s.id.charCodeAt(1) * 31 + s.id.charCodeAt(2)), skor = KUNCI.map(() => Math.min(100, Math.round(o.kp + (R2() - .5) * 18)));
    const hadir = Object.entries(s.staf).map(([r, n]) => [r, n, Math.max(n - (R2() < .4 ? 1 : 0) - (R2() < .1 ? 1 : 0), 0)]);
    const tahap = [['Penerimaan dan cek bahan', '03:00', '04:00'], ['Persiapan', '04:00', '05:30'], ['Memasak', '05:30', '08:00'], ['Porsioning dan pengemasan', '08:00', '09:15'], ['Uji organoleptik dan simpan sampel', '09:00', '09:20'], ['Distribusi', '09:20', '11:30']];
    return `<div class="title"><div><h1>Produksi & QC · ${esc(s.n)}</h1><p class="muted">Kepala juru masak ${esc(s.masak)} · ahli gizi ${esc(s.gizi)} · menu hari ini: ${esc(menuHari(TODAY).n)}</p></div></div>
    <div class="kpis">${tile('Diproduksi', nf(o.prod), `rencana ${nf(o.rencana)} porsi`, 'produksi')}${tile('Uji mutu hari ini', o.qc === 'Lulus' ? '✓ Lulus' : '✕ Gagal', o.qc === 'Lulus' ? 'rasa, aroma, tekstur dan suhu sesuai' : 'sayur kurang matang, dimasak ulang 25 menit', 'produksi', o.qc === 'Lulus' ? '' : 'bad')}${tile('Skor keamanan pangan', o.kp + '<small>/100</small>', 'rata-rata 5 kunci keamanan pangan', 'produksi')}${tile('Kehadiran', `${hadir.reduce((a, h) => a + h[2], 0)}<small> / ${hadir.reduce((a, h) => a + h[1], 0)}</small>`, 'petugas dapur', 'produksi')}</div>
    <div class="g2"><section class="card"><h2>Tahapan hari ini</h2><ul class="tl">${tahap.map(([n, a, b]) => `<li><span class="num">${a}–${b}</span>${badge('Selesai', 'green', '✓')}<span>${n}</span></li>`).join('')}</ul></section>
    <section class="card"><h2>5 kunci keamanan pangan</h2><ul class="cost">${KUNCI.map((k, i) => `<li><span>${k}</span><div class="bars"><i class="b ${skor[i] < 75 ? 'low' : ''}" style="width:${skor[i]}%"></i></div><span class="num s">${skor[i]}</span></li>`).join('')}</ul><p class="s muted">Sampel setiap menu disimpan 3 × 24 jam di lemari pendingin untuk uji laboratorium bila ada keluhan.</p></section></div>
    <section class="card"><h2>Petugas per peran</h2><table class="tbl stack"><thead><tr><th>Peran</th><th>Terjadwal</th><th>Hadir</th></tr></thead><tbody>${hadir.map(([r, n, h]) => `<tr><td>${r}</td><td class="num">${n}</td><td class="num ${h < n ? 'warnt' : ''}">${h}${h < n ? ' · ' + (n - h) + ' izin' : ''}</td></tr>`).join('')}</tbody></table></section>
    <section class="card"><div class="head"><h2>Skor keamanan pangan, 20 hari</h2></div>${garis('kp', 'Skor keamanan pangan', OPS[s.id].map(x => x.kp), v => nf(v), { unit: 'dari 100', batas: 80, nm: 'ambang', diff: v => nf(v) + ' ' + tx('poin'), min: 'auto' })}<p class="s muted">Garis abu-abu: ambang 80.</p></section>${demo}`; }
  return `<div class="title"><div><h1>Produksi & QC</h1><p class="muted">Hari ini di ${esc(scopeName())}. Pilih satu dapur untuk melihat tahapan, 5 kunci keamanan pangan dan kehadiran petugas.</p></div></div>
  <section class="card"><table class="tbl stack"><thead><tr><th>Dapur</th><th>Diproduksi / rencana</th><th>Uji mutu</th><th>Keamanan pangan</th><th>Uji gagal 20 hari</th></tr></thead><tbody>${sp.map(s => { const o = OPS[s.id][last], fails = OPS[s.id].filter(x => x.qc === 'Gagal').length; return `<tr><td>${spLk(s.id)}</td><td class="num">${nf(o.prod)} / ${nf(o.rencana)}</td><td>${o.qc === 'Lulus' ? badge('Lulus', 'green', '✓') : badge('Gagal', 'red', '✕')}</td><td><span class="ub"><i style="width:${o.kp}%" class="${o.kp < 75 ? 'low' : ''}"></i></span> <span class="num s">${o.kp}</span></td><td class="num ${fails > 1 ? 'warnt' : ''}">${fails}</td></tr>`; }).join('')}</tbody></table></section>${demo}`; };

/* ---------- Menu & Gizi ---------- */
const menuPage = () => { const sp = inScope().filter(s => !s.persiapan), I = ids(), sek = KLIEN.filter(x => I.has(x.dapur)), last = DAYS.length - 1, week = DAYS.slice(-5), next = [0, 1, 2, 3, 4].map(i => MENU[(DAYS.length + i) % MENU.length]);
  const jen = Object.keys(TARGET), scale = { Klinik: .84, Kantor: 1, Pabrik: 1.24, Proyek: 1.32, 'Rumah sakit': 1.08 };
  const alg = sek.filter(x => x.alergi).reduce((a, x) => a + x.alergi, 0), avgGizi = DAYS.map((d, i) => sp.length ? sp.reduce((a, s) => a + OPS[s.id][i].gizi, 0) / sp.length : 0);
  return `<div class="title"><div><h1>Menu & Gizi</h1><p class="muted">Menu bergilir dua pekan, disusun ahli gizi. Nilai gizi dihitung untuk porsi kantor lalu disesuaikan per segmen.</p></div></div>
  <section class="card"><h2>Pekan ini dan pekan depan</h2><div class="wk">${week.map(d => { const m = menuHari(d); return `<div class="dy ${d === TODAY ? 'today' : ''}"><span class="over">${hari(d)} ${tgl(d)}${d === TODAY ? ' · hari ini' : ''}</span><b>${esc(m.n)}</b><span class="s muted num">${m.e} kkal · ${m.p} g protein</span>${m.alergen ? badge('Mengandung ' + m.alergen, 'orange', '!') : ''}</div>`; }).join('')}${next.map((m, i) => `<div class="dy nx"><span class="over">${namaHari(i + 1)} · pekan depan</span><b>${esc(m.n)}</b><span class="s muted num">${m.e} kkal · ${m.p} g protein</span>${m.alergen ? badge('Mengandung ' + m.alergen, 'orange', '!') : ''}</div>`).join('')}</div><p class="s muted">Pekan depan banyak kantor libur akhir tahun; menu tetap disiapkan untuk rumah sakit dan pabrik.</p></section>
  <div class="g2"><section class="card"><h2>Menu hari ini per segmen</h2><table class="tbl"><thead><tr><th>Segmen</th><th>Energi</th><th>Protein</th><th>Terhadap target</th></tr></thead><tbody>${jen.map(j => { const m = menuHari(TODAY), e = Math.round(m.e * scale[j]), p = Math.round(m.p * scale[j]), r = Math.min(pct(e, TARGET[j].e), pct(p, TARGET[j].p)); return `<tr><td>${j}</td><td class="num">${e} <span class="muted">/ ${TARGET[j].e} kkal</span></td><td class="num">${p} <span class="muted">/ ${TARGET[j].p} g</span></td><td>${r >= 100 ? badge('Memenuhi', 'green', '✓') : r >= 90 ? badge(nf(r) + '%', 'orange', '!') : badge(nf(r) + '%', 'red', '✕')}</td></tr>`; }).join('')}</tbody></table><p class="s muted">Target sekali makan sekitar 30–35% angka kecukupan gizi harian (disederhanakan untuk demo).</p></section>
  <section class="card"><h2>Alergi tercatat</h2><p><b class="num strong" style="font-size:28px">${alg}</b> orang di ${sek.filter(x => x.alergi).length} klien</p><ul class="find">${sek.filter(x => x.alergi).sort((a, b) => b.alergi - a.alergi).slice(0, 6).map(x => `<li><span class="num strong">${x.alergi}</span><span>${skLk(x.sk || x.id)} <span class="muted">· ${esc(pick2(x.id))}</span></span></li>`).join('')}</ul><p class="s muted">Orang dengan alergi mendapat lauk pengganti; daftar dicek juru masak setiap pagi.</p></section></div>
  <section class="card"><div class="head"><h2>Pencapaian gizi rata-rata, 20 hari</h2><span class="s muted">persen dari target</span></div>${garis('gizi', 'Pencapaian gizi rata-rata', avgGizi, v => nf(v, 1) + '%', { batas: 100, nm: 'target', diff: v => nf(v, 1) + ' ' + tx('poin'), min: 'auto', short: v => nf(v) + '%' })}<p class="s muted">Garis abu-abu: 100% target.</p></section>${demo}`; };
const pick2 = id => ['telur', 'ikan', 'kacang', 'udang', 'kedelai', 'susu'][id.charCodeAt(id.length - 1) % 6];

/* ---------- Pasokan ---------- */
const pasokan = () => { const I = ids(), list = po().filter(p => I.has(p.dapur)).sort((a, b) => b.tgl.localeCompare(a.tgl)), area = S.area || lockArea() || '';
  const lokal = PEMASOK.filter(p => p.jenis !== 'Distributor');
  return `<div class="title"><div><h1>Pasokan</h1><p class="muted">Pesanan bahan pangan, harga pasar terhadap harga kontrak, dan pemasok.</p></div></div>
  <section class="card"><div class="head"><h2>Pesanan pembelian</h2><span class="s muted">${list.filter(p => p.st === 'Menunggu persetujuan').length} menunggu persetujuan</span></div><table class="tbl stack"><thead><tr><th>Pesanan</th><th>Bahan</th><th>Pemasok</th><th>Harga</th><th>Total</th><th>Status</th></tr></thead><tbody>${list.slice(0, 40).map(p => { const b = BH(p.b), over = p.harga > b.kontrak; return `<tr><td class="num">${p.id}<div class="s muted">${spLk(p.dapur)} · ${tgl(p.tgl)}</div></td><td>${esc(b.n)}<div class="s muted num">${nf(p.qty)} ${b.sat}</div></td><td>${esc(PM(p.pm).n)}<div class="s muted">${esc(PM(p.pm).jenis)}</div></td><td class="num ${over ? 'warnt' : ''}">${rp(p.harga)}<div class="s muted">kontrak ${rp(b.kontrak)}${over ? ' · +' + nf(pct(p.harga - b.kontrak, b.kontrak), 0) + '%' : ''}</div></td><td class="num">${rp(p.harga * p.qty)}</td><td>${badge(p.st, ...STP[p.st])}${p.st === 'Menunggu persetujuan' ? `<div class="row" style="gap:6px;margin-top:6px">${act('po', `data-po="${p.id}:Disetujui"`, 'Setujui', 'btn sm')}${act('po', `data-po="${p.id}:Ditolak"`, 'Tolak', 'btn sm dg')}</div>` : ''}</td></tr>`; }).join('')}</tbody></table></section>
  <div class="g2"><section class="card"><div class="head"><h2>Harga pasar vs harga kontrak</h2><span class="s muted">${area ? esc(KB(area).n) : 'rata-rata semua area'}, survei pekan ini</span></div><ul class="dv">${BAHAN.map(b => { const v = area ? b.survei[area] : AREA.reduce((a, k) => a + b.survei[k.id], 0) / AREA.length, d = pct(v - b.kontrak, b.kontrak); return `<li><span>${esc(b.n)}<small class="muted"> ${rp(Math.round(v))}/${b.sat}</small></span><span class="dvb"><i class="${d > 0 ? 'pos' : 'neg'}" style="${d > 0 ? 'left:50%' : `right:50%`};width:${Math.min(50, Math.abs(d) * 2.5)}%"></i></span><span class="num s ${d > 10 ? 'warnt' : ''}">${d > 0 ? '+' : ''}${nf(d, 0)}%</span></li>`; }).join('')}</ul><p class="s muted">Kanan: di atas harga kontrak. Lebih dari 10% di atasnya perlu penjelasan di pesanan.</p></section>
  <section class="card"><div class="head"><h2>Pemasok</h2><span class="s muted">${nf(pct(lokal.reduce((a, p) => a + p.nilai, 0), PEMASOK.reduce((a, p) => a + p.nilai, 0)), 0)}% nilai belanja ke UMKM dan koperasi lokal</span></div><table class="tbl stack"><thead><tr><th>Pemasok</th><th>Bahan</th><th>Tepat waktu</th><th>Nilai/bln</th></tr></thead><tbody>${PEMASOK.map(p => `<tr><td>${esc(p.n)}<div class="s muted">${esc(p.jenis)} · ${esc(KB(p.area).n)}</div></td><td>${p.bahan.map(b => esc(BH(b).n)).join(', ')}</td><td class="num ${p.tepat < 88 ? 'warnt' : ''}">${p.tepat}%</td><td class="num">${rp(p.nilai * 1e9)}</td></tr>`).join('')}</tbody></table></section></div>${demo}`; };

/* ---------- Penerima ---------- */
const klien = () => { const I = ids(), q = S.q.trim().toLowerCase(), all = KLIEN.filter(x => I.has(x.dapur)), list = all.filter(x => (S.jen === 'all' || x.j === S.jen) && (!q || [x.n, SP(x.dapur).n, tx(x.n), tx(SP(x.dapur).n)].join(' ').toLowerCase().includes(q))), K = kirim();
  return `<div class="title"><div><h1>Klien</h1><p class="muted">${nf(all.length)} klien · ${nf(all.reduce((a, x) => a + x.porsi, 0))} porsi per hari di ${esc(scopeName())}.</p></div><input class="search" type="search" placeholder="Cari klien atau dapur" aria-label="Cari klien" value="${esc(S.q)}" data-in="q"></div>
  <div class="chips" role="group">${[['all', 'Semua']].concat(Object.keys(SEGMEN).map(j => [j, j])).map(([k, l]) => `<button class="chip" aria-pressed="${S.jen === k}" data-jen="${k}">${l}<span class="n">${k === 'all' ? all.length : all.filter(x => x.j === k).length}</span></button>`).join('')}</div>
  <section class="card">${list.length ? `<table class="tbl stack"><thead><tr><th>Klien</th><th>Segmen</th><th>Porsi/hari</th><th>Dapur</th><th>Jarak</th><th>Alergi</th><th>Hari ini</th></tr></thead><tbody>${list.map(x => { const k = K.find(y => y.sk === x.id); return `<tr><td>${skLk(x.id)}</td><td>${x.j}</td><td class="num">${nf(x.porsi)}</td><td>${spLk(x.dapur)}</td><td class="num">${nf(x.jarak, 1)} km</td><td class="num">${x.alergi || '—'}</td><td>${k ? (k.status === 'Terlambat' ? badge('Tiba ' + jam(k.tiba), 'red', '!') : badge('Tiba ' + jam(k.tiba), 'green', '✓')) : '—'}</td></tr>`; }).join('')}</tbody></table>` : '<div class="empty"><p class="strong">Tidak ada yang cocok.</p><button class="btn sm q" data-act="clearq">Hapus filter</button></div>'}</section>${demo}`; };
const skDlg = id => { const x = SK(id), k = kirim().find(y => y.sk === id), ins = insiden().filter(i => i.sk === id);
  dlg(`<div class="head"><div><span class="over">${x.j} · ${esc(KB(x.area).n)}</span><h2>${esc(x.n)}</h2></div>${closeX}</div>
  <dl class="dl"><dt>Porsi per hari</dt><dd class="num">${nf(x.porsi)}</dd><dt>Penanggung jawab</dt><dd>${esc(x.pic)}</dd><dt>Harga kontrak</dt><dd class="num">${rp(JUAL[x.j])} per porsi</dd><dt>Dilayani oleh</dt><dd>${spLk(x.dapur)}, ${nf(x.jarak, 1)} km</dd><dt>Alergi tercatat</dt><dd>${x.alergi ? x.alergi + ' (' + pick2(x.id) + ')' : 'Tidak ada'}</dd></dl>
  ${k ? `<div class="note ${k.status === 'Terlambat' || k.suhu < 60 ? 'w' : 'ok'}"><span><b>Hari ini:</b> berangkat ${jam(k.berangkat)}, tiba ${jam(k.tiba)}, ${nf(k.suhu, 1)}°C, ${nf(k.terima)} dari ${nf(k.rencana)} porsi. Driver ${esc(k.driver)}. BAST ${k.bast.toLowerCase()}.</span></div>` : ''}
  <h3>Insiden</h3>${ins.length ? `<ul class="find">${ins.map(i => `<li>${badge(i.st, ...STI[i.st])}<span><button class="lk" data-in="${i.id}">${esc(JENIS[i.j][0])}</button> <span class="muted">${tgl(i.d)}</span></span></li>`).join('')}</ul>` : '<p class="muted">Tidak ada dalam 20 hari terakhir.</p>'}
  <div class="row"><button type="button" class="btn q" data-x>Tutup</button></div>`); };
const spDlg = id => { const s = SP(id), h = health(s), o = s.persiapan ? null : OPS[s.id].at(-1);
  dlg(`<div class="head"><div><span class="over">${esc(KB(s.area).n)} · ${esc(s.kec)}</span><h2>${esc(s.n)}</h2></div>${closeX}</div>
  <div class="row wrap">${badge(...h)}</div>
  <dl class="dl"><dt>Mitra dapur</dt><dd>${esc(MITRA.find(y => y.id === s.mit).n)}</dd><dt>Kepala dapur</dt><dd>${esc(s.kepala)}</dd><dt>Ahli gizi</dt><dd>${esc(s.gizi)}</dd><dt>Akuntan</dt><dd>${esc(s.akuntan)}</dd><dt>Kapasitas</dt><dd class="num">${nf(s.cap)} porsi/hari</dd><dt>Porsi per hari</dt><dd class="num">${s.persiapan ? 'belum ada' : nf(penerima(s.id)) + ' di ' + KLIEN.filter(x => x.dapur === s.id).length + ' lokasi'}</dd><dt>Petugas</dt><dd class="num">${Object.values(s.staf).reduce((a, b) => a + b, 0)} orang</dd></dl>
  ${o ? `<div class="note ok"><span><b>Hari ini:</b> ${nf(o.kirim)} porsi terkirim, ${o.tepat}% tepat waktu, uji mutu ${o.qc.toLowerCase()}, gizi ${o.gizi}% target.</span></div>` : '<div class="note a"><span>Dapur ini masih persiapan: renovasi dan sertifikasi laik higiene.</span></div>'}
  <div class="row wrap"><button type="button" class="btn" data-dapur="${s.id}">Lihat dapur ini</button><button type="button" class="btn q" data-x>Tutup</button></div>`); };

/* ---------- Keuangan ---------- */
const keuangan = () => { const I = ids(), sp = inScope().filter(s => !s.persiapan), ang = ANGGARAN.filter(a => I.has(a.dapur)), last = DAYS.length - 1;
  const cat = [['bahan', 'Bahan pangan'], ['ops', 'Operasional'], ['honor', 'Upah petugas'], ['dist', 'Distribusi']];
  const avgc = k => sp.length ? sp.reduce((a, s) => a + OPS[s.id][last].biaya[k], 0) / sp.length : 0, tot = cat.reduce((a, [k]) => a + avgc(k), 0);
  const rev = kirim().filter(k => I.has(k.dapur)).reduce((a, k) => a + k.terima * JUAL[SK(k.sk).j], 0), cost = sp.reduce((a, s) => { const o = OPS[s.id][last]; return a + o.prod * Object.values(o.biaya).reduce((x, y) => x + y, 0); }, 0);
  const cpp = DAYS.map((d, i) => sp.length ? sp.reduce((a, s) => a + Object.values(OPS[s.id][i].biaya).reduce((x, y) => x + y, 0), 0) / sp.length : 0);
  return `<div class="title"><div><h1>Keuangan</h1><p class="muted">Batas biaya ${rp(BATAS)} per porsi. Dana operasional dikirim ke dapur per termin 10 hari kerja setelah laporan diverifikasi.</p></div></div>
  <div class="kpis">${tile('Realisasi', rp(ang.reduce((a, x) => a + x.real, 0)), nf(pct(ang.reduce((a, x) => a + x.real, 0), ang.reduce((a, x) => a + x.anggaran, 0)), 1) + '% dari anggaran ' + rp(ang.reduce((a, x) => a + x.anggaran, 0)), 'keuangan')}${tile('Biaya per porsi hari ini', rp(Math.round(tot)), tot > BATAS ? 'di atas batas' : `${rp(Math.round(BATAS - tot))} di bawah batas`, 'keuangan', tot > BATAS ? 'bad' : '')}${tile('Margin kotor hari ini', nf(pct(rev - cost, rev), 1) + '<small>%</small>', `${rp(rev - cost)} dari penjualan ${rp(rev)}`, 'klien', rev < cost ? 'bad' : '')}${tile('Termin menunggu', String(ang.filter(a => a.termin[1].st === 'Menunggu verifikasi').length), 'dapur menunggu verifikasi laporan', 'verifikasi')}</div>
  <div class="g2"><section class="card"><h2>Biaya per porsi hari ini</h2><div class="stack1">${cat.map(([k, l], i) => `<i class="c${i}" style="width:${avgc(k) / BATAS * 100}%" title="${l}: ${rp(Math.round(avgc(k)))}"></i>`).join('')}</div><ul class="cost">${cat.map(([k, l], i) => `<li><span><i class="sw c${i}"></i>${l}</span><span></span><span class="num s">${rp(Math.round(avgc(k)))} · ${nf(pct(avgc(k), tot), 0)}%</span></li>`).join('')}</ul><p class="s muted">Lebar penuh batang = batas ${rp(BATAS)}.</p></section>
  <section class="card"><div class="head"><h2>Biaya per porsi, 20 hari</h2></div>${garis('biaya', 'Biaya per porsi', cpp, v => rp(Math.round(v)), { good: 0, batas: BATAS, nm: 'batas', min: 'auto' })}<p class="s muted">Garis abu-abu: batas ${rp(BATAS)}.</p></section></div>
  <section class="card"><h2>Per dapur</h2><table class="tbl stack"><thead><tr><th>Dapur</th><th>Realisasi terhadap anggaran</th><th>Termin 1</th><th>Termin 2</th></tr></thead><tbody>${ang.map(a => `<tr><td>${spLk(a.dapur)}</td><td><span class="ub"><i style="width:${Math.min(100, pct(a.real, a.anggaran))}%"></i></span> <span class="num s">${nf(pct(a.real, a.anggaran), 0)}% · ${rp(a.real)}</span></td>${a.termin.map(t => `<td>${badge(t.st, t.st === 'Dikirim ke dapur' ? 'green' : t.st === 'Diproses' ? 'blue' : 'orange', t.st === 'Dikirim ke dapur' ? '✓' : t.st === 'Diproses' ? '◐' : '○')}<div class="s muted num">${rp(t.nilai)}</div></td>`).join('')}</tr>`).join('')}</tbody></table></section>${demo}`; };

/* ---------- Verifikasi ---------- */
const verifikasi = () => { const I = ids(), all = dok().filter(d => I.has(d.dapur)), list = all.filter(d => S.dokF === 'all' || d.st === S.dokF);
  return `<div class="title"><div><h1>Verifikasi dokumen</h1><p class="muted">Laporan mingguan dapur. Pengendali keuangan dan manajer area memeriksa sebelum dana termin dikirim.</p></div></div>
  <div class="chips" role="group">${[['Menunggu', 'Menunggu'], ['Dikembalikan', 'Dikembalikan'], ['Terverifikasi', 'Terverifikasi'], ['all', 'Semua']].map(([k, l]) => `<button class="chip" aria-pressed="${S.dokF === k}" data-dokf="${k}">${l}<span class="n">${k === 'all' ? all.length : all.filter(d => d.st === k).length}</span></button>`).join('')}</div>
  <section class="card">${list.length ? `<table class="tbl stack"><thead><tr><th>Dokumen</th><th>Dapur</th><th>Periode</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>${list.map(d => `<tr><td>${esc(d.n)}<div class="s muted">${d.id} · ${d.kat}${d.nilai ? ' · ' + rp(d.nilai) : ''}</div>${d.catatan ? `<div class="s warnt">${esc(d.catatan)}</div>` : ''}</td><td>${spLk(d.dapur)}</td><td>${d.periode}</td><td>${badge(d.st, ...STD[d.st])}</td><td>${d.st === 'Menunggu' ? `<div class="row" style="gap:6px">${act('verif', `data-dok="${d.id}:Terverifikasi"`, 'Verifikasi', 'btn sm')}${act('verif', `data-dok="${d.id}:Dikembalikan"`, 'Kembalikan', 'btn sm q')}</div>` : '—'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty"><p class="strong">Tidak ada dokumen di sini.</p></div>'}</section>${demo}`; };


/* ---------- peta: pulau fiktif digambar sekali ke kanvas, ditampilkan dengan Leaflet ---------- */
let LM = null, lmKey = '', lmView = null, T = null; const imgCache = {};
const terrain = () => { if (T) return T; const n = MW * MH, k = new Uint8Array(n), e = new Float32Array(n);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x; e[i] = elev(x, y); k[i] = e[i] > 0 ? areaIdx(x, y) : 0; }
  const cx = AREA.map(() => [0, 0, 0]), bb = AREA.map(() => [MW, MH, 0, 0]);
  for (let i = 0; i < n; i += 2) if (k[i]) { const x = i % MW, y = Math.floor(i / MW), c = cx[k[i] - 1], b = bb[k[i] - 1]; c[0] += x; c[1] += y; c[2]++; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
  return T = { k, e, ctr: cx.map(c => [c[0] / c[2], c[1] / c[2]]), bb }; };
const cssv = v => getComputedStyle(document.body).getPropertyValue(v).trim();
const rgb = v => { v = cssv(v); if (v[0] === '#') { if (v.length === 4) v = '#' + [...v.slice(1)].map(c => c + c).join(''); return [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); } const m = v.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const terrainURL = () => { const light = document.body.classList.contains('light'), key = (light ? 'l' : 'd') + S.area; if (imgCache[key]) return imgCache[key];
  const { k, e } = terrain(), cv = document.createElement('canvas'); cv.width = MW; cv.height = MH; const g = cv.getContext('2d'), im = g.createImageData(MW, MH), px = im.data;
  const sea = light ? [208, 226, 234] : [10, 20, 26], deep = light ? [184, 208, 222] : [4, 10, 14], shallow = light ? [228, 240, 244] : [20, 38, 46];
  const land = light ? [238, 239, 230] : [34, 38, 34], hill = light ? [210, 213, 194] : [64, 68, 56], acc = rgb('--accent'), line = light ? [160, 160, 150] : [96, 100, 92], coast = light ? [110, 140, 152] : [64, 104, 114];
  const sel = S.area ? AREA.findIndex(x => x.id === S.area) + 1 : 0;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x, kk = k[i], ev = e[i]; let c;
    if (!kk) c = ev > -.07 ? mix(sea, shallow, (ev + .07) / .07) : mix(sea, deep, Math.min(1, -ev * 2.5));
    else { const sh = x > 1 && y > 1 ? (e[i] - e[i - 2 * MW - 2]) * 55 : 0; c = mix(land, hill, Math.min(1, ev * 1.8)).map(v => v + sh * (light ? 26 : 20));
      if (sel && kk === sel) c = mix(c, acc, light ? .14 : .18); else if (sel) c = mix(c, sea, .5);
      const r = x < MW - 1 ? k[i + 1] : kk, d = y < MH - 1 ? k[i + MW] : kk;
      if (!r || !d) c = coast; else if (r !== kk || d !== kk) c = sel && (kk === sel || r === sel || d === sel) ? acc : line; }
    const o = i * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255; }
  g.putImageData(im, 0, 0); return imgCache[key] = cv.toDataURL(); };
const LL = (x, y) => [MH - y, x];
const mountMap = () => { if (LM) { LM.remove(); LM = null; } const el = $('#map'); if (!el || !window.L) return; let ok = false; try { ok = !!document.createElement('canvas').getContext('2d'); } catch (e) { } if (!ok) return;
  const r2 = role(), I = ids(), lk = lockArea(), t = terrain(), key = S.area + '|' + S.dapur;
  LM = L.map(el, { crs: L.CRS.Simple, minZoom: -1.5, maxZoom: 2.5, zoomSnap: .25, attributionControl: false, maxBounds: [[-200, -200], [MH + 200, MW + 200]], maxBoundsViscosity: .8 });
  L.imageOverlay(terrainURL(), [[0, 0], [MH, MW]]).addTo(LM);
  if (key === lmKey && lmView) LM.setView(lmView.c, lmView.z, { animate: false });
  else if (S.dapur) LM.setView(LL(SP(S.dapur).x, SP(S.dapur).y), 1, { animate: false });
  else if (S.area) { const b = t.bb[AREA.findIndex(x => x.id === S.area)]; LM.fitBounds([LL(b[0], b[3]), LL(b[2], b[1])], { padding: [24, 24], animate: false }); }
  else LM.fitBounds([[60, 80], [MH - 60, MW - 80]], { animate: false });
  lmKey = key; lmView = { c: LM.getCenter(), z: LM.getZoom() }; LM.on('moveend', () => { lmView = { c: LM.getCenter(), z: LM.getZoom() }; });
  AREA.forEach((k, i) => L.marker(LL(...t.ctr[i]), { interactive: false, keyboard: false, icon: L.divIcon({ className: 'arealbl' + (S.area && S.area !== k.id ? ' off' : '') + (S.area === k.id ? ' sel' : ''), html: '<span>' + esc(k.n) + '</span>', iconSize: [0, 0] }) }).addTo(LM));
  if (S.area || S.dapur) { const K = kirim(); KLIEN.filter(x => I.has(x.dapur)).forEach(x => { const s = SP(x.dapur), kr = K.find(y => y.sk === x.id), bad = kr && (kr.status === 'Terlambat' || kr.suhu < 60);
    L.polyline([LL(s.x, s.y), LL(x.x, x.y)], { color: bad ? cssv('--h-red') : cssv('--muted'), weight: bad ? 2 : 1.2, opacity: bad ? .95 : .6, dashArray: bad ? null : '3 4', interactive: false }).addTo(LM);
    L.circleMarker(LL(x.x, x.y), { radius: 4.5, weight: 1.5, color: cssv('--canvas'), fillColor: bad ? cssv('--h-red') : cssv('--text'), fillOpacity: 1, bubblingMouseEvents: false })
      .bindTooltip(`<b>${esc(x.n)}</b><br>${nf(x.porsi)} porsi/hari${kr ? ` · tiba ${jam(kr.tiba)} · ${nf(kr.suhu, 1)}°C` : ''}`, { direction: 'top', offset: [0, -5] }).on('click', () => skDlg(x.id)).addTo(LM); }); }
  DAPUR.filter(s => !r2.mit || s.mit === r2.mit).forEach(s => { const h = health(s), on = I.has(s.id);
    L.circleMarker(LL(s.x, s.y), { radius: S.dapur === s.id ? 11 : 8, weight: 3, color: cssv('--canvas'), fillColor: cssv('--h-' + h[1]), fillOpacity: on ? 1 : .4, opacity: on ? 1 : .4, bubblingMouseEvents: false })
      .bindTooltip(`<b>${esc(s.n)}</b><br>${h[0]}${s.persiapan ? '' : ' · ' + nf(penerima(s.id)) + ' porsi/hari'}`, { direction: 'top', offset: [0, -7] }).on('click', () => spDlg(s.id)).addTo(LM); });
  LM.on('click', ev => { if (lk) return; const x = Math.floor(ev.latlng.lng), y = Math.floor(MH - ev.latlng.lat); if (x < 0 || y < 0 || x >= MW || y >= MH) return; const kk = t.k[y * MW + x]; if (!kk) return; const id = AREA[kk - 1].id;
    if (r2.mit && !DAPUR.some(s => s.mit === r2.mit && s.area === id)) return; S.area = S.area === id && !S.dapur ? '' : id; S.dapur = ''; safe(); });
};

/* ---------- render and events ---------- */
const labelCells = () => $$('.stack td:not([data-l])').forEach(c => { c.dataset.l = c.closest('table').tHead?.rows[0].cells[c.cellIndex]?.textContent || ''; });
const PAGES = { ringkasan, insiden: insidenPage, pengiriman, produksi, menu: menuPage, pasokan, klien, keuangan, verifikasi };
const render = () => { applyTheme(); fixScope(); shell(); $('#view').innerHTML = PAGES[route()](); labelCells(); mountMap(); save(); };
const JUDUL = document.title, gantiBahasa = b => { BHS = b === 'en' ? 'en' : 'id'; document.documentElement.lang = BHS; document.title = tx(JUDUL); pop = null; $('#toast').hidden = true; if ($('#dlg').open) $('#dlg').close(); safe(); };
const safe = () => { try { render(); } catch (e) { console.error(e); $('#view').innerHTML = `<div class="note d"><span>Terjadi kesalahan: ${esc(e.message)} <button class="link" data-act="reset">Atur ulang data demo</button></span></div>`; } };

document.addEventListener('click', e => {
  const t = e.target, b = t.closest('button,a,[data-area],[data-sp]'), d = b?.dataset || {};
  if (pop && !t.closest('.pop') && d.pop !== pop) { pop = null; if (!b) return safe(); }
  if (!b || b.disabled) return;
  if (b.hasAttribute('data-x')) { $('#dlg').close(); return; }
  if (d.pop) { pop = pop === d.pop ? null : d.pop; return safe(); }
  if (d.role) { S.role = d.role; S.area = ''; S.dapur = ''; pop = null; safe(); return toast(`Masuk sebagai ${role().n}.`); }
  if (d.bhs) { try { localStorage.setItem('tb-lang', d.bhs); } catch (e) { } gantiBahasa(d.bhs); return $(`[data-bhs=${d.bhs}]`).focus(); }
  if (d.theme != null) { S.theme = d.theme; pop = null; return safe(); }
  if (d.area != null) { if (!lockArea()) { S.area = d.area; S.dapur = ''; } pop = null; return safe(); }
  if (d.dapur != null) { if (!role().dapur) { S.dapur = d.dapur; if (d.dapur) S.area = SP(d.dapur).area; } pop = null; if ($('#dlg').open) $('#dlg').close(); return safe(); }
  if (d.sp) return spDlg(d.sp);
  if (d.sk) return skDlg(d.sk);
  if (d.in) return insDlg(d.in);
  if (d.insf) { S.insF = d.insf; return safe(); }
  if (d.dokf) { S.dokF = d.dokf; return safe(); }
  if (d.jen) { S.jen = d.jen; return safe(); }
  if (d.kf) { S.kf = d.kf; return safe(); }
  if (d.bast) { snap(); S.bast[d.bast] = true; save(); safe(); return toast('BAST ditandai sudah ditandatangani.', true); }
  if (d.po) { const [id, st] = d.po.split(':'); snap(); S.po[id] = st; save(); safe(); return toast(`${id} ${st.toLowerCase()}.`, true); }
  if (d.dok) { const [id, st] = d.dok.split(':'); if (st === 'Dikembalikan') return dlg(`<div class="head"><h2>Kembalikan ${id}</h2>${closeX}</div><form class="col" data-form="kembali" data-id="${id}"><label class="field"><span>Apa yang perlu diperbaiki?</span><textarea name="cat" rows="3" required></textarea></label><div class="row"><button class="btn" type="submit">Kembalikan ke dapur</button><button type="button" class="btn q" data-x>Batal</button></div></form>`);
    snap(); S.dok[id] = { st }; save(); safe(); return toast(`${id} terverifikasi.`, true); }
  const a = d.act;
  if (a === 'lapor') return laporDlg();
  if (a === 'clearq') { S.q = ''; S.jen = 'all'; return safe(); }
  if (a === 'reset') { snap(); const th = S.theme; S = fresh(); S.theme = th; pop = null; save(); safe(); return toast('Data demo diatur ulang.', true); }
});
document.addEventListener('submit', e => { const f = e.target, k = f.dataset.form; if (!k) return; e.preventDefault(); const v = n => f.elements[n].value.trim();
  if (k === 'ins') { snap(); const id = f.dataset.id, nx = f.dataset.next, o = S.ins[id] || {}; S.ins[id] = { st: nx, log2: (o.log2 || []).concat({ d: TODAY, t: `${nx === 'Selesai' ? 'Selesai' : 'Ditangani'} oleh ${role().orang}: ${v('cat')}` }) }; save(); $('#dlg').close(); safe(); return toast(`Insiden ${id}: ${nx.toLowerCase()}.`, true); }
  if (k === 'lapor') { snap(); const sk = SK(v('sk')), j = v('j'), id = 'IN-' + (401 + S.baru.length); S.baru.push({ id, j, sev: JENIS[j][1], dapur: sk.dapur, sk: sk.id, d: TODAY, st: 'Dilaporkan', det: v('det'), pelapor: role().orang, log: [{ d: TODAY, t: 'Dilaporkan oleh ' + role().orang }] }); S.insF = 'open'; save(); $('#dlg').close(); location.hash = 'insiden'; safe(); return toast(`Laporan ${id} terkirim ke ${SP(sk.dapur).kepala}.`, true); }
  if (k === 'kembali') { snap(); S.dok[f.dataset.id] = { st: 'Dikembalikan', catatan: v('cat') }; save(); $('#dlg').close(); safe(); return toast(`${f.dataset.id} dikembalikan.`, true); }
});
let qT;
document.addEventListener('input', e => { if (e.target.dataset.in !== 'q') return; clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value; safe(); const f = $('[data-in="q"]'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }, 200); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { pop = null; safe(); } });
addEventListener('hashchange', () => { pop = null; if ($('#dlg').open) $('#dlg').close(); safe(); scrollTo?.(0, 0); });
addEventListener('storage', e => { if (e.key === 'tb-lang') gantiBahasa(e.newValue); }); // dipilih di tab atau bingkai lain
try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (!S.theme) safe(); }); } catch (e) { }
document.title = tx(JUDUL); safe();
}

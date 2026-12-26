// Opens every tab, role, filter, menu, dialog and map tooltip in English, then fails if any text is still Indonesian. PLAYWRIGHT=<folder with playwright> node bahasa.mjs
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path';
const { chromium } = createRequire(path.resolve(process.env.PLAYWRIGHT || '.') + '/x.js')('playwright'), D = import.meta.dirname;
const s = http.createServer(async (q, r) => { const u = q.url.split(/[?#]/)[0], g = /^\/img\/[\w-]+\.webp$/.test(u), f = g ? u : { '/': 'index.html', '/demo/': 'demo/index.html' }[u]; r.setHeader('content-type', g ? 'image/webp' : 'text/html'); if (g || f) try { return r.end(await readFile(path.join(D, f))); } catch { } r.statusCode = 404; r.end(); });
await new Promise(o => s.listen(0, '127.0.0.1', o));
const B = `http://127.0.0.1:${s.address().port}/`, nyala = () => chromium.launch({ channel: 'chrome' }); let b, n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const buka = async (lang, w = 1440, u = 'demo/') => { const c = await b.newContext({ viewport: { width: w, height: 900 } }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => ok(false, 'error: ' + e.message)); await p.goto(B + u); if (lang === 'en') await p.click('.bhs [lang=en]'); return p; };
const alat = () => {
  window.SISA = {}; window.BOLEH = new Set([...DAPUR.flatMap(s => [s.kepala, s.gizi, s.akuntan, s.masak, s.kec]), ...MITRA.flatMap(m => [m.n, m.ketua]), ...KLIEN.map(k => k.pic), ...KIRIM.map(k => k.driver), ...PEMASOK.map(p => p.n), ...Object.values(ROLES).map(r => r.orang), ORG.prov, ORG.badan, 'Dapur Raya', 'Rice was cold.']);
  const KATA = /\b(yang|dan|dengan|tidak|untuk|dari|sudah|belum|ini|itu|atau|pada|bisa|kalau|satu|hari|lalu|semua|setelah|sebelum|pekan|di|ke|oleh|adalah|masih|orang|porsi|dapur|klien|area ini|insiden|pengiriman|biaya|batas|menunggu|selesai|ditangani|terlambat|tepat|suhu|gizi|alergi|pemasok|bahan|harga|laporan|dokumen|miliar|juta|jt|rb|kkal|izin|petugas|Mei|Agu|Okt|Des|Min|Sen|Sel|Rab|Kam|Jum|Sab)\b/i;
  window.tik = () => new Promise(r => setTimeout(r)); const bersih = t => { for (const n of BOLEH) t = t.split(n).join(''); return t; };
  window.lihat = nm => { const W = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ALL); while (W.nextNode()) { const x = W.currentNode; if (/SCRIPT|STYLE/.test(x.nodeName + x.parentNode.nodeName) || (x.parentElement || x).closest('.bhs,#backhome')) continue; for (const t of x.nodeType === 3 ? [x.data] : x.nodeType === 1 && !x.closest('.bhs') ? ['aria-label', 'aria-valuetext', 'title', 'placeholder', 'data-l'].map(a => x.getAttribute(a)) : []) if (t && KATA.test(bersih(t))) SISA[t.trim()] ||= nm; } };
  window.ke = async h => { location.hash = h; await tik(); await tik(); await new Promise(r => setTimeout(r, 15)); lihat('#' + h); }; window.klik = async (e, nm) => { (typeof e === 'string' ? document.querySelector(e) : e).click(); await tik(); await tik(); lihat(nm || String(e)); };
};
let p; const belum = new Set(), sisa = new Map();
const jalan = async (nm, f) => { try { b = await nyala(); await f(); await b.close(); } catch (e) { ok(false, nm + ': ' + e.message.split('\n')[0]); } };
/* one part in English, each in its own Chrome (a long-running one may be closed by the system); collects what was left untranslated */
const bagian = (nm, f) => jalan(nm, async () => { p = await buka('en'); await p.evaluate(alat); await f(); const [b, s] = await p.evaluate(() => [[...BELUM].filter(s => !BOLEH.has(s)), Object.entries(SISA)]); b.forEach(x => belum.add(x)); s.forEach(([k, v]) => sisa.set(k, v)); await p.context().close(); });
let peran = [];
await bagian('data', async () => {
  peran = await p.evaluate(() => Object.keys(ROLES));
  await p.evaluate(() => { [DAPUR, KLIEN, AREA].flat().map(x => x.n).concat(MENU.flatMap(m => [m.n, m.alergen]), BAHAN.flatMap(b => [b.n, b.sat, b.kat]), PEMASOK.map(x => x.jenis), PO.map(x => x.st), KIRIM.flatMap(x => [x.status, x.bast]), INSIDEN.flatMap(i => [i.det, i.st, i.sev, ...i.log.map(l => l.t)]), Object.values(JENIS).flat(), DOK.flatMap(d => [d.n, d.kat, d.st, d.catatan, d.periode]), ANGGARAN.flatMap(a => a.termin.flatMap(t => [t.n, t.st])), Object.keys(SEGMEN), Object.values(ROLES).map(r => r.n), DAPUR.flatMap(s => Object.keys(s.staf))).filter(Boolean).forEach(T); });
});
const TAB = ['ringkasan', 'insiden', 'pengiriman', 'produksi', 'menu', 'pasokan', 'klien', 'keuangan', 'verifikasi'];
for (const r of peran) await bagian('role ' + r, () => p.evaluate(async ([r, TAB]) => {
  await klik('[data-pop=role]', 'role menu'); await klik(`[data-role=${r}]`, 'role ' + r);
  for (const t of TAB) { await ke(t); for (const q of ['insf', 'kf', 'jen', 'dokf']) for (const v of [...document.querySelectorAll(`.chip[data-${q}]`)].map(x => x.dataset[q])) await klik(`.chip[data-${q}="${v}"]`, r + ' ' + t + ' ' + v); }
  for (const m of ['area', 'sp']) { const e = document.querySelector(`[data-pop=${m}]`); if (!e.disabled) { await klik(e, 'menu ' + m); await klik(document.querySelector(`[data-pop=${m}]`)); } }
}, [r, TAB]));
await bagian('scopes', () => p.evaluate(async TAB => {
  await klik('[data-pop=role]'); await klik('[data-role=direktur]');
  for (const k of [...AREA.map(a => ['area', a.id]), ...DAPUR.map(d => ['dapur', d.id])]) { await klik(`[data-pop=${k[0] === 'area' ? 'area' : 'sp'}]`); if (!document.querySelector(`.pop [data-${k[0]}="${k[1]}"]`)) { await klik('[data-area=""]'); await klik(`[data-pop=${k[0] === 'area' ? 'area' : 'sp'}]`); } await klik(`.pop [data-${k[0]}="${k[1]}"]`); for (const t of TAB) await ke(t); }
  await klik('[data-area=""]');
}, TAB));
await bagian('dialogs', () => p.evaluate(async () => {
  await ke('klien'); await klik('.chip[data-jen=all]'); const tekan = async (a, v) => { const b = document.createElement('button'); b.setAttribute(a, v); document.body.append(b); b.click(); b.remove(); await tik(); await tik(); lihat(a + ' ' + v); document.querySelector('#dlg').close(); };
  for (const x of KLIEN) await tekan('data-sk', x.id); for (const x of DAPUR) await tekan('data-sp', x.id); for (const x of INSIDEN) await tekan('data-in', x.id);
}));
await bagian('actions', () => p.evaluate(async () => {
  const kirim = async (sel, isi) => { const f = document.querySelector(sel); Object.entries(isi).forEach(([k, v]) => { f.elements[k].value = v; }); f.requestSubmit(); await tik(); await tik(); lihat(sel); };
  await ke('insiden'); for (const st of ['Dilaporkan', 'Ditangani']) { await klik(`[data-insf=${st}]`); await klik('[data-in]'); const id = document.querySelector('#dlg form').dataset.id; await kirim('#dlg form', { cat: 'Called the client.' }); await klik('[data-insf=all]'); await klik(`[data-in="${id}"]`); document.querySelector('#dlg').close(); }
  await klik('[data-act=lapor]'); const j = document.querySelector('#dlg select').value; await kirim('#dlg form', { det: 'Rice was cold.' }); if (JSON.parse(localStorage['dapur-raya-v1']).baru[0].j !== j) throw Error('type saved wrongly');
  await klik('#undo'); await klik('[data-pop=role]'); await klik('[data-act=reset]');
  await klik('[data-pop=role]'); await klik('[data-role=kepala]'); await ke('pengiriman'); await klik('[data-kf=all]'); if (document.querySelector('[data-bast]')) await klik('[data-bast]');
  await klik('[data-pop=role]'); await klik('[data-role=mitra]'); await ke('pasokan'); for (const v of ['Disetujui', 'Ditolak']) { const e = document.querySelector(`[data-po$="${v}"]`); if (e) await klik(e, 'po ' + v); }
  await klik('[data-pop=role]'); await klik('[data-role=manajer]'); await ke('verifikasi'); await klik('[data-dok$=Terverifikasi]'); await klik('[data-dok$=Dikembalikan]'); await kirim('#dlg form', { cat: 'Receipt missing.' });
  const S = JSON.parse(localStorage['dapur-raya-v1']); if (!Object.values(S.dok).some(d => d.st === 'Dikembalikan')) throw Error('state is no longer Indonesian');
}));
await bagian('search', async () => {
  await p.evaluate(async () => { await ke('klien'); });
  for (const [q, ada] of [['Hospital', 1], ['RS Melati', 1], ['batu ampar kitchen', 1], ['dapur batu ampar', 1], ['zzz', 0]]) { await p.fill('.search', q); await p.waitForTimeout(260); ok(await p.locator('#view tbody tr').count() > 0 === !!ada && await p.inputValue('.search') === q, 'search ' + q); await p.evaluate(q => lihat('search ' + q), q); }
  await p.click('[data-act=clearq]');
});
await bagian('empty states', () => p.evaluate(async () => { for (const d of DAPUR) { await klik('[data-area=""]'); await klik('[data-pop=sp]'); await klik(`.pop [data-dapur=${d.id}]`); for (const [t, q] of [['insiden', 'insf'], ['verifikasi', 'dokf'], ['klien', 'jen'], ['pengiriman', 'kf']]) { await ke(t); for (const v of [...document.querySelectorAll(`.chip[data-${q}]`)].map(x => x.dataset[q])) await klik(`.chip[data-${q}="${v}"]`); } } await klik('[data-area=""]'); }));
await bagian('map', async () => {
  await p.evaluate(async () => { await klik('[data-pop=area]'); await klik('.pop [data-area=K2]'); await ke('ringkasan'); }); await p.waitForTimeout(300);
  const L = await p.locator('#map path.leaflet-interactive').all(); let tip = 0; ok(L.length > 20, 'map has clients and kitchens'); for (const x of L) { await x.dispatchEvent('mouseover'); await p.waitForTimeout(5); tip += await p.locator('.leaflet-tooltip').count() ? 1 : 0; await p.evaluate(() => lihat('map')); await x.dispatchEvent('mouseout'); }
  for (const x of L.slice(0, 3)) { await x.dispatchEvent('mouseover'); await p.evaluate(() => lihat('map again')); await x.dispatchEvent('mouseout'); }
  ok(tip === L.length, `tooltips ${tip}/${L.length}`); ok(/Sela Hulu Area/.test(await p.locator('.arealbl.sel').innerText()), 'area label'); });
await bagian('chart', () => p.evaluate(async () => { for (const t of ['ringkasan', 'menu', 'keuangan']) { await ke(t); const r = document.querySelector('.rb-p'); r.focus(); for (let i = 0; i < 20; i++) { r.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); lihat('chart ' + t); } } }));
await bagian('format', async () => { await p.evaluate(async () => { await ke('keuangan'); }); const t = await p.innerText('body'); ok(/Rp[\d.]+ billion/.test(t) && /Rp28,000/.test(t) && /Fri, 18 Dec 2026/.test(t), 'English formats'); ok(await p.title() === 'Dapur Raya · catering operations', 'title'); });
await bagian('switching', async () => {
  const q = await p.context().newPage(); await q.goto(B + 'demo/'); ok(await q.evaluate(() => document.documentElement.lang) === 'en', 'choice is remembered');
  await q.click('.bhs [lang=id]'); await p.waitForFunction(() => document.documentElement.lang === 'id'); ok(/Biaya per porsi/.test(await p.innerText('#view')) && await p.title() === 'Dapur Raya · operasional katering', 'other tab follows'); await q.click('.bhs [lang=en]'); await p.waitForFunction(() => document.documentElement.lang === 'en'); await q.close(); });
for (const w of [390, 360]) for (const l of ['id', 'en']) await jalan(`phone ${w} ${l}`, async () => { const m = await buka(l, w); for (const t of TAB) { await m.evaluate(async t => { location.hash = t; await new Promise(r => setTimeout(r, 60)); }, t); const x = await m.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('#top button,#top a')].map(e => e.getBoundingClientRect().right - innerWidth)]); ok(Math.max(...x) <= 0, `${w} ${l} ${t} overflows ${Math.max(...x)}`); } ok(await m.evaluate(() => document.querySelector('#top').offsetHeight) < 75, `${w} ${l} top bar is one line`); await m.context().close(); });
await jalan('introduction', async () => {
  const i = await buka('id', 1440, ''), a = await i.innerText('body'); await i.click('.bhs [lang=en]'); const e = await i.innerText('body'), g = await i.evaluate(async () => { const r = []; for (const x of document.querySelectorAll('main img')) { x.loading = 'eager'; await x.decode().catch(() => { }); r.push([x.currentSrc.split('/').pop(), x.naturalWidth, x.naturalHeight, x.alt]); } return r; });
  ok(g.length === 4 && g.every(x => /-en\.webp$/.test(x[0]) && x[1] === 1984 && x[2] >= 1100), 'introduction pictures ' + JSON.stringify(g.map(x => x.slice(0, 3)))); const L = e.split('\n').concat(g.map(x => x[3]), await i.title()).filter(t => /\b(yang|dan|dengan|tidak|untuk|dari|di|dapur(?! raya)|ini|semua|buka|klien|atau|setiap|halaman|coba)\b/i.test(t)); ok(!L.length, 'introduction left ' + JSON.stringify(L));
  await i.click('.bhs [lang=id]'); ok(await i.innerText('body') === a, 'introduction goes back'); for (const l of ['id', 'en']) { await i.click(`.bhs [lang=${l}]`); await i.setViewportSize({ width: 360, height: 800 }); ok(await i.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'introduction 360 ' + l); } });
ok(!belum.size, `not translated ${belum.size}: ${JSON.stringify([...belum].slice(0, 60))}`); ok(!sisa.size, `Indonesian left ${sisa.size}: ${JSON.stringify([...sisa].slice(0, 40))}`);
console.log(`${n - bad} of ${n} checks passed`); s.close(); process.exit(bad ? 1 : 0);

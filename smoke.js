// jsdom smoke test: node smoke.js  (set JSDOM_PATH if jsdom lives elsewhere)
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');
const html = require('fs').readFileSync(__dirname + '/demo/index.html', 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const boot = pre => new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/', pretendToBeVisual: true, beforeParse(w) { if (pre) w.localStorage.setItem('dapur-raya-v1', pre); w.matchMedia = () => ({ matches: false, addEventListener() { } }); w.scrollTo = () => { }; w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; } });
const sleep = (ms = 30) => new Promise(r => setTimeout(r, ms));
(async () => {
for (const pre of ['x', 'null', '{"v":1,"role":"nope"}', '{"v":1,"role":"manajer","ins":{},"baru":"x"}']) { const x = boot(pre); await sleep(); ok(/Ringkasan/.test(x.window.document.querySelector('h1')?.textContent), 'bad state ' + pre); }
const w = boot().window, d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)], errs = []; w.addEventListener('error', e => errs.push(e.message));
const click = async el => { if (!el) throw new Error('missing at ' + new Error().stack.split('\n')[2]); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(); };
const go = async h => { w.location.hash = h; await sleep(60); };
const submit = async f => { f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(); };
await sleep();
// fictional data only; none of the original app's leftovers
const T = d.body.textContent;
ok(/Data demo/.test(T) && /Sela Raya/.test(T), 'demo line and fictional province');
ok(!/lorem|TODO|Head Chef|Allocated|warning|critical/i.test(d.body.innerHTML.replace(/<script[\s\S]*<\/script>/, '')), 'no filler or English leftovers');
ok(!/undefined|NaN/.test($('#view').textContent), 'no broken values');
ok($$('.kpi').length === 8 && $('#map.lmap'), 'overview: 8 KPIs and map');
ok($$('.badge').every(b => b.querySelector('.bi')), 'every status has an icon');
ok(!$$('.btn').some(b => /fill|solid/.test(b.className)), 'outline buttons only');
// scope: map tap narrows, breadcrumb back
await click($('[data-pop="area"]')); await click($('.pop [data-area="K2"]')); ok(/Area Sela Hulu/.test($('h1').textContent) && $$('.tbl tbody tr').length === 4, 'tap regency narrows to 4 kitchens');
await click($('[data-pop="sp"]')); ok($('.pop [data-dapur]'), 'kitchen dropdown opens'); await click($$('.pop [data-dapur]')[1]);
ok(/Dapur Hulu Damai/.test($('h1').textContent), 'pick kitchen from dropdown');
await click($('.crumb [data-area=""]')); ok(/Sela Raya/.test($('h1').textContent), 'breadcrumb back to province');
// kitchen and school are tappable everywhere
await click($('[data-sp]')); ok($('#dlg').open && /Kepala dapur/.test($('#dlg').textContent), 'kitchen detail'); await click($('#dlg [data-dapur]'));
ok(!$('#dlg').open && /^Ringkasan Dapur/.test($('h1').textContent), 'jump to kitchen scope'); await click($('.crumb [data-area=""]'));
// every tab renders
for (const h of ['insiden', 'pengiriman', 'produksi', 'menu', 'pasokan', 'klien', 'keuangan', 'verifikasi']) { await go(h); ok($('h1') && !$('.note.d') && !/undefined|NaN/.test($('#view').textContent), 'tab ' + h); ok($('.tabs2 a.on').getAttribute('href') === '#' + h, 'tab marked ' + h); }
// incidents: filter, workflow with undo
await go('insiden'); const open0 = $$('.tbl tbody tr').length; ok(open0 > 0, 'open incidents listed');
await click($('[data-insf="Selesai"]')); ok($$('.tbl tbody tr').every(r => /Selesai/.test(r.textContent)), 'filter selesai');
await click($('[data-insf="open"]')); await click($('[data-in]')); ok($('#dlg').open && $('#dlg form[data-form="ins"]'), 'incident detail with action');
const f = $('#dlg form'); f.elements.cat.value = 'Driver diganti, rute dipersingkat.'; const id = f.dataset.id, nx = f.dataset.next; await submit(f);
await click($(`[data-insf="all"]`)); await click($(`[data-in="${id}"]`)); ok(new RegExp(nx).test($('#dlg .row.wrap').textContent) && /Driver diganti/.test($('#dlg').textContent), 'incident moved on, note logged'); $('#dlg').close();
await click($('#undo')); await click($(`[data-insf="all"]`)); await click($(`[data-in="${id}"]`)); ok(!/Driver diganti/.test($('#dlg').textContent), 'undo restores'); $('#dlg').close();
// report a new incident
await click($('[data-act="lapor"]')); const lf = $('#dlg form[data-form="lapor"]'); lf.elements.det.value = 'Nasi basi di dua lantai.'; await submit(lf);
ok(/IN-401/.test($('.tbl').textContent) && $('.tabs2 .cnt').textContent == open0 + 1, 'new incident listed and counted');
// roles: scope lock and permissions
await click($('[data-pop="role"]')); await click($('[data-role="kepala"]'));
ok($('[data-pop="sp"]').disabled && /Dapur Batu Ampar/.test($('[data-pop="sp"]').textContent), 'kepala locked to own kitchen');
await go('verifikasi'); ok($$('[data-dok]').every(b => b.disabled), 'kepala cannot verify');
await click($('[data-pop="role"]')); await click($('[data-role="keuangan"]')); ok(/Area Sela Hulu/.test($('[data-pop="area"]').textContent) && $('[data-pop="area"]').disabled, 'ppk locked to regency');
const dk = $('[data-dok$=":Terverifikasi"]'); const dkid = dk.dataset.dok.split(':')[0]; await click(dk); await click($('[data-dokf="Terverifikasi"]')); ok(new RegExp(dkid).test($('.tbl').textContent), 'document verified');
await click($('[data-dokf="Menunggu"]')); await click($('[data-dok$=":Dikembalikan"]')); const kf = $('#dlg form[data-form="kembali"]'); kf.elements.cat.value = 'Nota kurang.'; await submit(kf);
await click($('[data-dokf="Dikembalikan"]')); ok(/Nota kurang/.test($('.tbl').textContent), 'returned with note');
// deliveries: problem filter, BAST action by kepala
await click($('[data-pop="role"]')); await click($('[data-role="direktur"]'));
await go('pengiriman'); const prob = $$('.tbl tbody tr').length; await click($('[data-kf="all"]')); ok($$('.tbl tbody tr').length > prob, 'delivery filter all shows more');
ok($$('.gantt .gr').length === $$('.tbl tbody tr').length && $('.gantt .lim'), 'trip chart with 11:30 line');
// school search and detail
await go('klien'); const sq = $('[data-in="q"]'); sq.value = 'RS Melati'; sq.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(260);
ok($$('.tbl tbody tr').length === 21 && $$('.tbl tbody tr').every(r => /RS Melati/.test(r.textContent)), 'search hospitals');
await click($('[data-sk]')); ok($('#dlg').open && /Dilayani oleh/.test($('#dlg').textContent), 'school detail'); $('#dlg').close();
// supply: approve PO with undo
await click($('[data-pop="role"]')); await click($('[data-role="mitra"]')); await go('pasokan');
const pb = $('[data-po$=":Disetujui"]'); if (pb) { const pid = pb.dataset.po.split(':')[0]; await click(pb); ok(!$(`[data-po^="${pid}:"]`), 'po approved'); await click($('#undo')); ok($(`[data-po^="${pid}:"]`), 'po undo'); }
ok($$('.dv li').length === 14, 'price vs contract for 14 foods');
// finance and menu: no circular charts
await go('keuangan'); ok($('.stack1') && $('.rb path.rf') && !/NaN|undefined/.test($('.rb').outerHTML), 'cost stack and limit line');
await go('menu'); ok($$('.wk .dy').length === 10 && $$('.tbl tbody tr').length === 5, 'menu two weeks, 5 levels');
ok(!d.body.innerHTML.match(/<circle[^>]*class="(pie|donut)|conic-gradient/), 'no circular charts');
// theme and reset
await click($('[data-pop="role"]')); await click($('[data-theme="light"]')); ok(d.body.classList.contains('light'), 'light theme');
await click($('[data-pop="role"]')); await click($('[data-act="reset"]')); ok(!/IN-401/.test(JSON.stringify(JSON.parse(w.localStorage.getItem('dapur-raya-v1')).baru)), 'reset clears');
ok(d.body.classList.contains('light'), 'reset keeps theme');
ok(!errs.length, 'no errors: ' + errs.join(' | '));
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();

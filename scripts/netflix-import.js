// Netflix izleme geçmişini (NetflixViewingHistory.csv) veri.json'a işler.
// Kullanım: node scripts/netflix-import.js <NetflixViewingHistory.csv yolu>
// Netflix → Hesap → Profil → İzleme etkinliği → "Tümünü indir" ile alınan dosya.
// Filmler tek kayıt; dizilerin bölümleri tek kayıtta toplanır (son izleme tarihi, ilk izleme, bölüm sayısı).
// Tekrar çalıştırılabilir: var olan Netflix kayıtları güncellenir, elle yapılan düzeltmeler (not, puan, afiş, kilitli tarih/ad) korunur.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA = path.join(__dirname, '..', 'veri.json');
const file = process.argv[2];
if (!file) { console.error('Kullanım: node scripts/netflix-import.js NetflixViewingHistory.csv'); process.exit(1); }

// Basit CSV okuyucu (tırnaklı alanlar, kaçışlı "" desteği)
function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

// Netflix tarihi hesabın diline göre "5/26/26", "26.05.2026" ya da "2026-05-26" olabilir
function toISO(d) {
  d = d.trim(); let m;
  const pad = n => String(n).padStart(2, '0'), yr = y => (y.length === 2 ? 2000 + +y : +y);
  if ((m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  if ((m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) return `${yr(m[3])}-${pad(m[1])}-${pad(m[2])}`;   // ABD: ay/gün/yıl
  if ((m = d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/))) return `${yr(m[3])}-${pad(m[2])}-${pad(m[1])}`;   // TR: gün.ay.yıl
  return null;
}

const EP = /Sezon|Bölüm|Sınırlı Dizi|Season|Episode|Chapter|Limited Series|Kitap/i;
const rows = parseCSV(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
const head = rows.shift().map(h => h.trim().toLowerCase());
const ti = head.indexOf('title'), di = head.indexOf('date');
if (ti < 0 || di < 0) { console.error('Dosyada Title/Date sütunları yok — doğru dosya mı?'); process.exit(1); }

const views = rows.map(r => ({ title: (r[ti] || '').replace(/[\u200b-\u200d\ufeff]/g, '').trim(), date: toISO(r[di] || '') }))
                  .filter(v => v.title && !v.title.startsWith(':') && v.date);
// "Ad: Altbaşlık" biçimi birden fazla kez geçiyorsa dizidir (ör. "1899: Sis", "1899: Gemi")
const twoPart = {};
for (const v of views) { const p = v.title.split(': '); if (p.length === 2) twoPart[p[0]] = (twoPart[p[0]] || 0) + 1; }

const groups = new Map();
for (const v of views) {
  const p = v.title.split(': ');
  const series = p.length >= 3 || (p.length === 2 && (EP.test(p[1]) || twoPart[p[0]] > 1));
  const title = series ? p[0].trim() : v.title, type = series ? 'series' : 'film';
  const k = type + '|' + title.toLocaleLowerCase('tr');
  const g = groups.get(k) || { type, title, date: v.date, firstDate: v.date, episodes: 0 };
  if (v.date > g.date) g.date = v.date;
  if (v.date < g.firstDate) g.firstDate = v.date;
  g.episodes++;
  groups.set(k, g);
}

const db = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const items = db.items || (db.items = []);
const byKey = new Map(items.filter(i => i.source === 'netflix').map(i => [i.type + '|' + (i.nfTitle || i.title).toLocaleLowerCase('tr'), i]));
let added = 0, updated = 0;
for (const [k, g] of groups) {
  const old = byKey.get(k);
  if (old) {
    if (!old.dateLocked) old.date = g.date;
    old.firstDate = g.firstDate;
    if (g.type === 'series') { if (!old.epLocked) old.episodes = g.episodes; } else if (g.episodes > 1) old.views = g.episodes;
    updated++;
  } else {
    const it = { id: crypto.randomUUID(), type: g.type, source: 'netflix', nfTitle: g.title, title: g.title, date: g.date, firstDate: g.firstDate,
                 rating: 0, note: '', image: '', extra: '' };
    if (g.type === 'series') it.episodes = g.episodes; else if (g.episodes > 1) it.views = g.episodes;
    items.push(it); added++;
  }
}
fs.writeFileSync(DATA, JSON.stringify(db, null, 2) + '\n');
const films = [...groups.values()].filter(g => g.type === 'film').length;
console.log(`Netflix: ${views.length} izleme → ${films} film, ${groups.size - films} dizi. ${added} yeni, ${updated} güncellendi.`);

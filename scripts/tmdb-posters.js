// Afişi olmayan film ve dizilerin afişini TMDB'den bulup veri.json'a yazar. GitHub Actions'ta çalışır.
// Gerekli sır: TMDB_KEY (TMDB → Ayarlar → API: "API Anahtarı" ya da "API Okuma Erişim Jetonu", ikisi de olur)
// Elle eklenmiş afişlere dokunmaz; bulunamayanları işaretler ve bir daha aramaz.
// Yapım yılı boşsa TMDB'deki yılı da doldurur.
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'veri.json');
const key = (process.env.TMDB_KEY || '').trim();
const manual = process.env.GITHUB_EVENT_NAME !== 'schedule';
const IMG = 'https://image.tmdb.org/t/p/w500';

function fail(msg) { console.error('HATA: ' + msg); process.exit(manual ? 1 : 0); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// v4 okuma jetonu (eyJ… ile başlar) başlıkla, v3 anahtarı adreste gönderilir
const bearer = key.startsWith('eyJ');
async function api(p, params) {
  const q = new URLSearchParams(params); if (!bearer) q.set('api_key', key);
  for (let t = 0; t < 4; t++) {
    const r = await fetch(`https://api.themoviedb.org/3${p}?${q}`, { headers: bearer ? { Authorization: 'Bearer ' + key } : {} });
    if (r.status === 401) fail('TMDB_KEY geçersiz');
    if (r.status === 429 || r.status >= 500) { await sleep(1500 * (t + 1)); continue; }
    if (!r.ok) return null;
    return r.json();
  }
  return null;
}

const norm = s => s.toLocaleLowerCase('tr').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// En iyi eşleşme: adı birebir tutan önce, sonra popülerlik; afişi olmayan sonuçlar elenir
function pick(results, title) {
  const n = norm(title);
  const ok = (results || []).filter(r => r.poster_path);
  if (!ok.length) return null;
  const exact = ok.filter(r => [r.title, r.name, r.original_title, r.original_name].some(x => x && norm(x) === n));
  return (exact.length ? exact : ok).sort((a, b) => (b.popularity || 0) - (a.popularity || 0))[0];
}

async function find(it) {
  const year = /^\d{4}$/.test(it.extra || '') ? it.extra : '';
  const kinds = it.type === 'series' ? ['tv', 'movie'] : ['movie', 'tv'];
  // Netflix Türkçe ad verir; önce Türkçe arar, gerekirse ilk aramada yıl filtresini bırakır
  for (const k of kinds) {
    const params = { query: it.title, language: 'tr-TR', include_adult: 'false' };
    if (year) params[k === 'movie' ? 'year' : 'first_air_date_year'] = year;
    let j = await api(`/search/${k}`, params);
    if (year && !j?.results?.length) { delete params.year; delete params.first_air_date_year; j = await api(`/search/${k}`, params); }
    const r = pick(j?.results, it.title);
    if (r) return { r, k };
  }
  // "Ad: Altbaşlık" biçiminde bulunamadıysa ana adla bir kez daha dene (ör. bölüm adı karışmış diziler)
  if (it.title.includes(': ')) return find({ ...it, title: it.title.split(': ')[0] });
  return null;
}

(async () => {
  if (!key) fail('TMDB_KEY sırrı eksik. Depo → Settings → Secrets and variables → Actions sayfasından ekle.');
  const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  const todo = data.items.filter(i => (i.type === 'film' || i.type === 'series') && !i.image && !i.tmdbMiss);
  console.log(`${todo.length} kayıt için afiş aranacak`);
  let found = 0, miss = 0;
  for (const it of todo) {
    const m = await find(it);
    if (m) {
      it.image = IMG + m.r.poster_path;
      it.tmdbId = `${m.k}/${m.r.id}`;
      const d = m.r.release_date || m.r.first_air_date || '';
      if (!it.extra && d) it.extra = d.slice(0, 4);
      found++;
    } else { it.tmdbMiss = true; miss++; console.log('Bulunamadı: ' + it.title); }
    await sleep(60);   // TMDB'yi yormamak için
  }
  fs.writeFileSync(DATA, JSON.stringify({ items: data.items }, null, 1));
  console.log(`Bitti: ${found} afiş bulundu, ${miss} bulunamadı.`);
})();

// Steam kütüphanesini çekip veri.json'a işler. GitHub Actions'ta çalışır.
// Gerekli sırlar: STEAM_KEY (Web API anahtarı), STEAM_PROFILE (profil linki, kullanıcı adı ya da SteamID64)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA = path.join(__dirname, '..', 'veri.json');
const key = (process.env.STEAM_KEY || '').trim();
const profile = (process.env.STEAM_PROFILE || '').trim();
const manual = process.env.GITHUB_EVENT_NAME !== 'schedule';

function fail(msg) {
  console.error('HATA: ' + msg);
  // Elle tetiklendiyse hata ver; günlük zamanlanmış çalışmada sessizce geç (her gün hata e-postası gelmesin)
  process.exit(manual ? 1 : 0);
}

async function resolveSteamId(input) {
  input = input.replace(/\/+$/, '');
  let m = input.match(/steamcommunity\.com\/profiles\/(\d{17})/);
  if (m) return m[1];
  m = input.match(/steamcommunity\.com\/id\/([^/]+)/);
  const vanity = m ? m[1] : input;
  if (/^\d{17}$/.test(vanity)) return vanity;
  const r = await fetch(`https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${encodeURIComponent(key)}&vanityurl=${encodeURIComponent(vanity)}`);
  if (!r.ok) fail(`Steam yanıtı ${r.status} (STEAM_KEY doğru mu?)`);
  const j = await r.json();
  if (j.response?.success !== 1) fail('Steam profili bulunamadı (STEAM_PROFILE doğru mu?)');
  return j.response.steamid;
}

(async () => {
  if (!key || !profile) fail('STEAM_KEY ve STEAM_PROFILE sırları eksik. Depo → Settings → Secrets and variables → Actions sayfasından ekle.');
  const steamid = await resolveSteamId(profile);
  const r = await fetch(`https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${encodeURIComponent(key)}&steamid=${steamid}&include_appinfo=1&include_played_free_games=1&format=json`);
  if (r.status === 401 || r.status === 403) fail('STEAM_KEY geçersiz');
  if (!r.ok) fail(`Steam yanıtı ${r.status}`);
  const games = (await r.json()).response?.games;
  if (!games) fail('Oyun listesi boş geldi. Steam profilinde "Oyun ayrıntıları" Herkese Açık olmalı.');

  const data = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : { items: [] };
  // Örnek (sample) kayıtlar gerçek Steam oyunlarıyla karışmasın
  const byApp = new Map(data.items.filter(i => i.appid && i.source === 'steam' && !i.sample).map(i => [i.appid, i]));
  let added = 0, updated = 0;
  for (const g of games) {
    const last = g.rtime_last_played ? new Date(g.rtime_last_played * 1000).toISOString().slice(0, 10) : null;
    const hours = Math.round((g.playtime_forever || 0) / 6) / 10;
    const it = byApp.get(g.appid);
    if (it) {
      it.playtime = hours;
      if (!it.dateLocked) it.date = last;
      if (!it.titleLocked) it.title = g.name;
      updated++;
    } else {
      data.items.push({ id: crypto.randomUUID(), type: 'game', source: 'steam', appid: g.appid,
        title: g.name, date: last, playtime: hours, rating: 0, note: '', image: '' });
      added++;
    }
  }
  fs.writeFileSync(DATA, JSON.stringify({ items: data.items }, null, 1));
  console.log(`${games.length} oyun bulundu · ${added} yeni · ${updated} güncellendi`);
})().catch(e => fail(e.message));

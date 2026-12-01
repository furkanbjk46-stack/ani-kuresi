# Sinema Rulosu

İzlediğim filmler ve oynadığım oyunlar, akan bir film şeridinde zaman tüneli olarak.

**Site:** https://furkanbjk46-stack.github.io/sinema-rulosu/

- Herkes izleyebilir; eklemek/düzenlemek için sağ üstten **Giriş** (GitHub fine-grained token: bu depo, Contents + Actions: Read and write).
- Veriler `veri.json` dosyasında, yüklenen afişler `yuklemeler/` klasöründe.
- Steam oyunları her gün `.github/workflows/steam.yml` ile çekilir. Gerekli sırlar (Settings → Secrets and variables → Actions):
  - `STEAM_KEY`: https://steamcommunity.com/dev/apikey
  - `STEAM_PROFILE`: profil linki, kullanıcı adı ya da SteamID64

## Örnek veriler

`node ornek-veri.js` 1000 örnek kayıt ekler, `node ornek-veri.js --sil` sadece örnekleri siler. Sonra değişikliği gönder:

```bash
git add veri.json && git commit -m "Örnekler" && git push
```

## Yerelde açmak

```bash
python -m http.server 4317
```

Sonra http://localhost:4317 (yerelde kayıtlar yine GitHub'daki depoya yazılır).

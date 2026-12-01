// 1000 örnek film + oyun üretir ve veri.json'a yazar.
// Mevcut veri varsa veri.yedek.json olarak saklanır.
// Örnekleri silmek için:  node ornek-veri.js --sil
const fs = require('fs');
const path = require('path');
const DATA = path.join(__dirname, 'veri.json');
const old = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : { items: [] };

if (process.argv.includes('--sil')) {
  const items = old.items.filter(i => !i.sample);
  fs.writeFileSync(DATA, JSON.stringify({ items }, null, 2));
  console.log(`Örnekler silindi, ${items.length} kendi kaydın kaldı.`);
  process.exit(0);
}
if (old.items.length) fs.writeFileSync(path.join(__dirname, 'veri.yedek.json'), JSON.stringify(old, null, 2));

let seed = 42; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

const realFilms = [
  ['Yıldızlararası',2014],['Başlangıç',2010],['Kara Şövalye',2008],['Parazit',2019],['Oppenheimer',2023],['Dune',2021],['Dune: İkinci Bölüm',2024],
  ['Esaretin Bedeli',1994],['Baba',1972],['Ucuz Roman',1994],['Dövüş Kulübü',1999],['Matrix',1999],['Forrest Gump',1994],['Gladyatör',2000],
  ['Joker',2019],['Whiplash',2014],['La La Land',2016],['Mad Max: Fury Road',2015],['Blade Runner 2049',2017],['Her',2013],['Ex Machina',2014],
  ['Prestij',2006],['Memento',2000],['Zodiac',2007],['Se7en',1995],['Kuzuların Sessizliği',1991],['Sıcak Kan',2001],['Amelie',2001],
  ['Ruhların Kaçışı',2001],['Prenses Mononoke',1997],['Yürüyen Şato',2004],['Oldboy',2003],['Cinayet Hatırası',2003],['Kış Uykusu',2014],
  ['Bir Zamanlar Anadolu\'da',2011],['Ahlat Ağacı',2018],['Babam ve Oğlum',2005],['Eşkıya',1996],['G.O.R.A.',2004],['Vizontele',2001],
  ['Hababam Sınıfı',1975],['Kelebeğin Rüyası',2013],['Mustang',2015],['Yol',1982],['Arrival',2016],['Sicario',2015],['Prisoners',2013],
  ['Nightcrawler',2014],['Drive',2011],['The Social Network',2010],['Gone Girl',2014],['No Country for Old Men',2007],['There Will Be Blood',2007],
  ['Grand Budapest Oteli',2014],['Her Şey Her Yerde Aynı Anda',2022],['Örümcek-Adam: Örümcek Evreninde',2018],['Coco',2017],['WALL·E',2008],
  ['Ratatouille',2007],['Ters Yüz',2015],['Avatar',2009],['Titanik',1997],['Yüzüklerin Efendisi: Kralın Dönüşü',2003],['Hobbit',2012],
  ['Batman',2022],['Top Gun: Maverick',2022],['John Wick',2014],['Barbie',2023],['Get Out',2017],['Hereditary',2018],['Midsommar',2019],
  ['The Lighthouse',2019],['Kuşlar',1963],['Sapık',1960],['Vertigo',1958],['2001: Bir Uzay Destanı',1968],['Cinnet',1980],['Alien',1979],
  ['Aliens',1986],['Terminatör 2',1991],['Geleceğe Dönüş',1985],['Jurassic Park',1993],['Yeşil Yol',1999],['Schindler\'in Listesi',1993],
  ['Er Ryan\'ı Kurtarmak',1998],['1917',2019],['Dunkirk',2017],['Tenet',2020],['Hayat Güzeldir',1997],['Cinema Paradiso',1988],
  ['Taksi Şoförü',1976],['Sıkı Dostlar',1990],['Casino',1995],['Kurt Adam',2024],['Killers of the Flower Moon',2023],['Past Lives',2023],
  ['Aftersun',2022],['Bir Ayrılık',2011],['Satıcı',2016],['Roma',2018],['Pan\'ın Labirenti',2006],['Su Kızı',2017],['Druk',2020],
];
const adj = ['Son','Kayıp','Sessiz','Kırmızı','Gece Yarısı','Uzak','Karanlık','Altın','Unutulmuş','Gizli','Soğuk','Yalnız','Kırık','Mavi','Sonsuz','Eski','Vahşi','Beyaz','Yanık','Derin'];
const noun = ['Tren','Liman','Yaz','Şehir','Rüya','Mektup','Ayna','Fener','Ada','Kuyu','Yolculuk','Saat','Gölge','Sokak','Bahçe','Nehir','Kule','Pusula','Yıldız','Sahil','Otel','Köprü'];
const tail = ['', '', '', ' II', ': Dönüş', ' Efsanesi', ' Günlükleri', ' ve Ötesi'];

const games = [
  [1145350,'Hades II'],[1145360,'Hades'],[1245620,'Elden Ring'],[367520,'Hollow Knight'],[620,'Portal 2'],[400,'Portal'],[292030,'The Witcher 3'],
  [1091500,'Cyberpunk 2077'],[1174180,'Red Dead Redemption 2'],[271590,'GTA V'],[570,'Dota 2'],[730,'Counter-Strike 2'],[413150,'Stardew Valley'],
  [105600,'Terraria'],[1086940,"Baldur's Gate 3"],[814380,'Sekiro'],[374320,'Dark Souls III'],[1593500,'God of War'],[2050650,'Resident Evil 4'],
  [1196590,'Resident Evil Village'],[504230,'Celeste'],[646570,'Slay the Spire'],[588650,'Dead Cells'],[1794680,'Vampire Survivors'],
  [251570,'7 Days to Die'],[892970,'Valheim'],[1172470,'Apex Legends'],[578080,'PUBG'],[252490,'Rust'],[346110,'ARK'],[1817070,'Spider-Man Remastered'],
  [2420110,'Horizon Forbidden West'],[1151640,'Horizon Zero Dawn'],[1888930,'The Last of Us Part I'],[1659420,'Uncharted'],[990080,'Hogwarts Legacy'],
  [489830,'Skyrim Special Edition'],[377160,'Fallout 4'],[22380,'Fallout: New Vegas'],[8870,'BioShock Infinite'],[550,'Left 4 Dead 2'],
  [220,'Half-Life 2'],[546560,'Half-Life: Alyx'],[1938090,'Call of Duty'],[1517290,'Battlefield 2042'],[359550,'Rainbow Six Siege'],
  [281990,'Stellaris'],[394360,'Hearts of Iron IV'],[289070,'Civilization VI'],[255710,'Cities: Skylines'],[427520,'Factorio'],[526870,'Satisfactory'],
  [945360,'Among Us'],[1097150,'Fall Guys'],[553850,'Helldivers 2'],[1966720,'Lethal Company'],[1426210,'It Takes Two'],[1222700,'A Way Out'],
  [1222670,'The Sims 4'],[1203220,'Naraka'],[391540,'Undertale'],[1150690,'OMORI'],[268910,'Cuphead'],[1868140,'Dave the Diver'],
  [753640,'Outer Wilds'],[210970,'The Witness'],[1113560,'NieR Replicant'],[524220,'NieR:Automata'],[1687950,'Persona 5 Royal'],
  [1811260,'EA FC'],[1328670,'Mass Effect Legendary'],[435150,'Divinity: Original Sin 2'],[1158310,'Crusader Kings III'],[1240440,'Halo Infinite'],
  [976730,'Halo MCC'],[1551360,'Forza Horizon 5'],[1716740,'Starfield'],[2358720,'Black Myth: Wukong'],[1325200,'Nioh 2'],[1627720,'Lies of P'],
  [1449850,'Yu-Gi-Oh! Master Duel'],[1238810,'Battlefield V'],[1144200,'Ready or Not'],[1364780,'Street Fighter 6'],[1778820,'Tekken 8'],
  [1172620,'Sea of Thieves'],[2379780,'Balatro'],[1145290,'Pummel Party'],[594650,'Hunt: Showdown'],[1599340,'Lost Ark'],[2139460,'Once Human'],
];
const platforms = ['PC','PS5','Switch','PC','PC','Xbox'];
const notes = ['Final sahnesi aklımdan çıkmıyor.','Sinemada izledim, ses tasarımı muhteşemdi.','İkinci yarısı biraz yavaştı.','Arkadaşlarla gece izledik.',
  'Müzikleri hâlâ dinliyorum.','Beklediğimden çok daha iyiydi.','Bir daha izlerim.','Görüntü yönetmenliği çok iyi.','','','',''];

const randDate = () => { // 2016-01 .. 2026-11, son yıllara daha yoğun
  const start = Date.UTC(2016,0,1), end = Date.UTC(2026,10,30);
  const t = start + Math.pow(rnd(), .7) * (end - start);
  return new Date(t).toISOString().slice(0,10);
};

const items = [];
for (let i = 0; i < 620; i++) {
  const real = i < realFilms.length;
  const [title, year] = real ? realFilms[i] : [`${pick(adj)} ${pick(noun)}${pick(tail)}`, 1960 + Math.floor(rnd()*66)];
  items.push({ id: `ornek-f${i}`, sample: true, type: 'film', source: 'manual', title, date: randDate(), extra: String(year),
    image: rnd() < .8 ? `https://picsum.photos/seed/film${i}/300/450` : '', rating: Math.floor(rnd()*6), note: pick(notes) });
}
for (let i = 0; i < 380; i++) {
  const [appid, name] = games[i % games.length];
  const replay = i >= games.length;
  const neverPlayed = rnd() < .08;
  items.push({ id: `ornek-g${i}`, sample: true, type: 'game', source: replay ? 'manual' : 'steam', appid, title: name,
    date: neverPlayed ? null : randDate(), playtime: neverPlayed ? 0 : Math.round(rnd()*rnd()*3000)/10,
    extra: replay ? pick(platforms) : '', rating: Math.floor(rnd()*6), note: '', image: '' });
}

fs.writeFileSync(DATA, JSON.stringify({ items: [...old.items.filter(i => !i.sample), ...items] }, null, 2));
console.log(`${items.length} örnek eklendi (620 film, 380 oyun).`);

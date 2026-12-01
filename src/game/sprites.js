// Piksel çizimler (bize ait). Her çizim: palet + satırlar; "." saydam.
const BASE_SPR = {
  player:{pal:{h:'#5a331c',s:'#f1c27d',e:'#1b1714',T:'#2a5a8a',t:'#3c82c4',b:'#7a4f2a',p:'#3a3448',o:'#24180f'},frames:[[
    '....hhhh....','...hhhhhh...','..hhsssshh..','..hsessesh..','...ssssss...','....ssss....','..TttttttT..','.sTttbbttTs.','.s.tttttt.s.','...tttttt...','...pppppp...','...pp..pp...','...pp..pp...','...oo..oo...'],[
    '....hhhh....','...hhhhhh...','..hhsssshh..','..hsessesh..','...ssssss...','....ssss....','..TttttttT..','.sTttbbttTs.','.s.tttttt.s.','...tttttt...','...pppppp...','..pp....pp..','..pp....pp..','..oo....oo..']]},
  tree:{pal:{g:'#3f8a3a',G:'#5bb04a',L:'#8fd46a',d:'#2c6230',w:'#6b4325',W:'#8a5a32'},frames:[[
    '......gggg......','....gggGGggg....','...ggGGGGGGgg...','..gggGGLGGGggg..','..ggGGLLGGGGgg..','.gggGGGGGGGgggg.','.ggdGGGGGGGGdgg.','.gggGGGGLGGGggg.','..ggdGGGGGGdgg..','..gggddGGddggg..','...ggdddddggg...','....gggggggg....','......wWWw......','......wWWw......','......wWWw......','.....wwWWww.....']]},
  stump:{pal:{w:'#6b4325',W:'#8a5a32',y:'#c9a06a'},frames:[['..wwwwww..','.wWWWWWWw.','.wWyyyyWw.','.wWWWWWWw.','..wwwwww..']]},
  rock:{pal:{k:'#3a3a46',K:'#6e6e7e',L:'#a4a4b4',H:'#d8d8e6',d:'#50505e',c:'#2a2a34'},frames:[['....kkkkkk....','..kkLLHHLLkk..','.kLLHHLLKKKdk.','.kLHLKKKcKKdk.','kKLKKKKKcKKKdk','kKKKcKKKKcKKdk','kKKKKcKKKKKddk','kdKKKKKKKKdddk','.kddKKKKKdddk.','..kkdddddddk..','....kkkkkkk...']]},
  crystal:{pal:{k:'#4e4e5c',K:'#8a8a98',L:'#c4c4d2',c:'#3fa8e8',C:'#c8f2ff',m:'#6fd3ff'},frames:[[
    '......cC......','..c...cCc..cC.','..cC..cmc..cm.','..cm..cmc..c..','.kcckkcmckkk..','.kKKKLLKKKKk..','.kKKLLKKKKKkk.','kKKKKKKKKKKKkk','kKKKKKKKKKKKKk','kkKKKKKKKKKKkk','.kkkKKKKKKkkk.','...kkkkkkkk...']]},
  rubble:{pal:{k:'#4e4e5c',K:'#8a8a98'},frames:[['..kk...kk.','.kKKk.kKk.','kKKKkkKKKk','.kkkk.kkk.']]},
  torch:{pal:{r:'#ff6a2e',f:'#ffb02e',F:'#fff0a0',w:'#5a3a1c',W:'#8a5a32',m:'#3a2a1a'},frames:[[
    '..r...','.rfr..','.fFfr.','.fFFf.','..ff..','.mwwm.','..wW..','..wW..','..wW..','..wW..','..wW..','.wwWw.'],[
    '...r..','..rfr.','.rfFf.','.fFFf.','..ff..','.mwwm.','..wW..','..wW..','..wW..','..wW..','..wW..','.wwWw.']]},
  fire:{pal:{r:'#ff6a2e',f:'#ffb02e',F:'#fff0a0',w:'#6b4325',k:'#5a5a66'},frames:[[
    '....r.....','...rfr..r.','..rfFfr.f.','..fFFFfrf.','.rfFFFFfr.','.wwfFFfww.','kwwwwwwwwk','.kkkkkkkk.'],[
    '.....r....','..r.rfr...','..frfFfr..','.rfFFFFf..','.rfFFFFfr.','.wwfFFfww.','kwwwwwwwwk','.kkkkkkkk.']]},
  gloom:{pal:{m:'#2a1f45',M:'#4a3580',L:'#6a52b0',y:'#ff4d6d',Y:'#ffd0d8'},frames:[[
    '....mmmmmm....','..mmMMMMMMmm..','.mMMLMMMMMMMm.','.mMMMMMMMMMMm.','mMMYyMMMMYyMMm','mMMyyMMMMyyMMm','mMMMMMMMMMMMMm','mMMMMmMMmMMMMm','.mmMMMMMMMMmm.','..mm.mmmm.mm..'],[
    '..............','....mmmmmm....','..mmMMMMMMmm..','.mMMLMMMMMMMm.','mMMYyMMMMYyMMm','mMMyyMMMMyyMMm','mMMMMMMMMMMMMm','mMMMMmMMmMMMMm','mmmMMMMMMMMmmm','.mmmmmmmmmmmm.']]},
  chest:{pal:{k:'#3a2412',B:'#b87a3c',b:'#8a5a2b',y:'#e8b93c'},frames:[[
    '.kkkkkkkkkk.','kBBBBBBBBBBk','kBbbbbbbbbBk','kyyyyyyyyyyk','kBBBByyBBBBk','kbbbbyybbbbk','kBBBBBBBBBBk','kbbbbbbbbbbk','.kkkkkkkkkk.']]},
  ichest:{pal:{k:'#20242e',B:'#a8b3c6',b:'#6a7488',y:'#6fd3ff'},frames:[[
    '.kkkkkkkkkk.','kBBBBBBBBBBk','kBbbbbbbbbBk','kyyyyyyyyyyk','kBBBByyBBBBk','kbbbbyybbbbk','kBBBBBBBBBBk','kbbbbbbbbbbk','.kkkkkkkkkk.']]},
  odun:{pal:{w:'#6b4325',W:'#a86a38',y:'#e0b070'},frames:[['..........','...wwwww..','.wWWWWWWw.','wyyWWWWWWw','wyyWWWWWWw','.wWWWWWWw.','..wwwwww..','..........']]},
  tas:{pal:{k:'#4e4e5c',K:'#9a9aa8',L:'#d0d0de'},frames:[['..........','...kkkk...','..kKKLKk..','.kKKLLKKk.','.kKKKKKKk.','.kkKKKKkk.','..kkkkkk..','..........']]},
  altin:{pal:{k:'#6a3a08',y:'#ffcf4a',Y:'#ffe9a0',o:'#e0a020'},frames:[['...kkkk...','..kyyyyk..','.kyYyyyok.','.kyYyyyok.','.kyyyyyok.','.kyyyyook.','..kooook..','...kkkk...']]},
  gem:{pal:{c:'#2f8ad0',C:'#6fd3ff',W:'#e8fbff'},frames:[['....cc....','...cCWc...','..cCWCCc..','.cCCCCCCc.','..cCCCCc..','...cCCc...','....cc....']]},
};

// Sürüm 2 için yeni çizimler (aynı palet ailesi)
const NEW_SPR = {
  sea:{pal:{a:'#2f7fc4',b:'#3a8fd4',c:'#5aaee6',w:'#bfe6ff'},frames:[[
    'aaaaaaaabbbbbbbbaaaaaaaabbbbbbbb','aaaaaaabbbbbbbbbaaaaaaabbbbbbbbb','aaaaaabbbbccbbbbaaaaaabbbbccbbbb','aaaaabbbbccccbbbaaaaabbbbccccbbb',
    'aaaabbbbcccwccbbaaaabbbbcccwccbb','aaabbbbbccccbbbbaaabbbbbccccbbbb','aabbbbbbbbbbbbbaaabbbbbbbbbbbbba','abbbbbbbbbbbbbaaabbbbbbbbbbbbbaa',
    'bbbbbbbbbbbbbaaabbbbbbbbbbbbbaaa','bbbbbbbbbbbbaaaabbbbbbbbbbbbaaaa','bbbbbbbbbbbaaaaabbbbbbbbbbbaaaaa','bbbbccbbbbaaaaaabbbbccbbbbaaaaaa',
    'bbbccccbbaaaaaaabbbccccbbaaaaaaa','bbcccwccaaaaaaaabbcccwccaaaaaaaa','bbbccccaaaaaaaaabbbccccaaaaaaaaa','bbbbbbaaaaaaaaaabbbbbbaaaaaaaaaa']]},
  copper:{pal:{k:'#3a3a46',K:'#6e6e7e',L:'#a4a4b4',H:'#d8d8e6',d:'#50505e',c:'#2a2a34',o:'#c8743a',O:'#f0a060',Y:'#ffe0a0'},frames:[['....kkkkkk....','..kkLLHHLLkk..','.kLLHoOLKKKdk.','.kLHLKoYoKKdk.','kKLKKKKOoKKKdk','kKOoKKKKKKoKdk','kKKOYKKKKoOddk','kdKKoKKKKKdddk','.kddKKKoOdddk.','..kkdddddddk..','....kkkkkkk...']]},
  tezgah:{pal:{w:'#6b4325',W:'#a86a38',y:'#e0b070',k:'#3a2412',s:'#9aa3b5'},frames:[[
    '..............','..s.......ss..','.sss......ss..','yyyyyyyyyyyyyy','WWWWWWWWWWWWWW','wWWWWWWWWWWWWw','wk..........kw','wk..........kw','wk..wwwwww..kw','wk..........kw','wk..........kw']]},
  firin:{pal:{k:'#3a3a46',K:'#7a7a88',L:'#a8a8b6',r:'#ff6a2e',f:'#ffb02e',F:'#fff0a0'},frames:[[
    '....KKKKKK....','...KLLLLLLK...','..KLLKKKKLLK..','.KLKKKKKKKKLK.','.KLKkkkkkkKLK.','.KLKkrfrfkKLK.','.KLKkfFFfkKLK.','.KLKkkkkkkKLK.','.KKKKKKKKKKKK.','.kkkkkkkkkkkk.'],[
    '....KKKKKK....','...KLLLLLLK...','..KLLKKKKLLK..','.KLKKKKKKKKLK.','.KLKkkkkkkKLK.','.KLKkfrfrkKLK.','.KLKkFFfFkKLK.','.KLKkkkkkkKLK.','.KKKKKKKKKKKK.','.kkkkkkkkkkkk.']]},
  kosucu:{pal:{m:'#1f2a3a',M:'#3a5578',L:'#5a7ba8',y:'#ffe14d'},frames:[[
    '..........','....mmmm..','..mmMMMMm.','.mMMyMMyMm','mMMMMMMMMm','mMLMMMMMMm','.mMMMMMMm.','.m.m..m.m.'],[
    '..........','....mmmm..','..mmMMMMm.','.mMMyMMyMm','mMMMMMMMMm','mMLMMMMMMm','.mMMMMMMm.','m.m....m.m']]},
  kaya:{pal:{k:'#3a3036',K:'#6a5a5e',L:'#8a7a7c',y:'#ff8a3c',Y:'#ffd08a'},frames:[[
    '.....kkkkkk.....','...kkKKKKKKkk...','..kKKLKKKKKKKk..','.kKKKKKKKKKKKKk.','.kKKyYKKKKyYKKk.','kKKKyyKKKKyyKKKk','kKKKKKKKKKKKKKKk','kKLKKKkkkkKKKKKk','kKKKKKKKKKKKKLKk','.kKKKKKKKKKKKKk.','..kkKKk..kKKkk..','..kkkk....kkkk..'],[
    '................','.....kkkkkk.....','...kkKKKKKKkk...','..kKKLKKKKKKKk..','.kKKyYKKKKyYKKk.','.kKKyyKKKKyyKKk.','kKKKKKKKKKKKKKKk','kKLKKKkkkkKKKKKk','kKKKKKKKKKKKKLKk','.kKKKKKKKKKKKKk.','.kkKKk....kKKkk.','.kkkk......kkkk.']]},
  buyucu:{pal:{m:'#2a2050',M:'#5a3f8a',L:'#8a6fd0',y:'#7fffd4',s:'#d8c8ff'},frames:[[
    '.....mm.....','....mMMm....','...mMMMMm...','..mMyMMyMm..','..mMMMMMMm..','.mMMLMMMMMm.','.mMMMMMMMMm.','mMMMLMMMMMMm','mMMMMMMMMMMm','.mMmMmMmMmm.','..s.......s.'],[
    '.....mm.....','....mMMm....','...mMMMMm...','..mMyMMyMm..','..mMMMMMMm..','.mMMLMMMMMm.','.mMMMMMMMMm.','mMMMLMMMMMMm','mMMMMMMMMMMm','.mmMmMmMmMm.','.s.......s..']]},
  orb:{pal:{y:'#7fffd4',w:'#ffffff'},frames:[['.yy.','ywwy','ywwy','.yy.']]},
  fener:{pal:{k:'#2a2030',w:'#eae4d8',W:'#c8c0b4',r:'#c0392b',R:'#8e2a20',y:'#fff0a0',Y:'#ffb02e',g:'#4a5468',G:'#6a7488',d:'#3a3448'},frames:[[
    '.....kk.....','....kRRk....','...kRRRRk...','..kkkkkkkk..','..kyYyyYyk..','..kyyYYyyk..','..kkkkkkkk..','.kkkkkkkkkk.','...kwwwWk...','...kwwwWk...','...krrrRk...','...krrrRk...','..kwwwwwWk..','..kwwkkwWk..','..kwwkkwWk..','..krrrrrRk..','..krrrrrRk..','..kwwwwwWk..','.kwwwwwwwWk.','.kwwwkkwwWk.','.kwwwkkwwWk.','.krrrrrrrRk.','.krrrrrrrRk.','kwwwwwwwwwWk','kwwwwkkwwwWk','gGGGGGGGGGGg','gGGgGGGGgGGg','.gggggggggg.']]},
  fener_off:{pal:{k:'#2a2030',w:'#eae4d8',W:'#c8c0b4',r:'#c0392b',R:'#8e2a20',y:'#4a4458',Y:'#3a3448',g:'#4a5468',G:'#6a7488',d:'#3a3448'},frames:[[
    '.....kk.....','....kRRk....','...kRRRRk...','..kkkkkkkk..','..kyYyyYyk..','..kyyYYyyk..','..kkkkkkkk..','.kkkkkkkkkk.','...kwwwWk...','...kwwwWk...','...krrrRk...','...krrrRk...','..kwwwwwWk..','..kwwkkwWk..','..kwwkkwWk..','..krrrrrRk..','..krrrrrRk..','..kwwwwwWk..','.kwwwwwwwWk.','.kwwwkkwwWk.','.kwwwkkwwWk.','.krrrrrrrRk.','.krrrrrrrRk.','kwwwwwwwwwWk','kwwwwkkwwwWk','gGGGGGGGGGGg','gGGgGGGGgGGg','.gggggggggg.']]},
  achest:{pal:{k:'#4a2c06',B:'#ffd86a',b:'#e0a020',y:'#fff3b0'},frames:[[
    '.kkkkkkkkkk.','kBBBBBBBBBBk','kBbbbbbbbbBk','kyyyyyyyyyyk','kBBBByyBBBBk','kbbbbyybbbbk','kBBBBBBBBBBk','kbbbbbbbbbbk','.kkkkkkkkkk.']]},
  bakir:{pal:{k:'#5a3a24',o:'#c8743a',O:'#f0a060'},frames:[['..........','...kkkk...','..kooOok..','.kooOOook.','.kooooook.','.kkooookk.','..kkkkkk..','..........']]},
  bakir_kulce:{pal:{k:'#7a4420',o:'#d88a48',O:'#ffc08a'},frames:[['..........','..........','...kkkkkk.','..kOOOOok.','.kOOooook.','.kkkkkkk..','..........','..........']]},
  lif:{pal:{g:'#7fb04a',G:'#b0d878'},frames:[['..........','...g...g..','..gG..gG..','..gG.gG...','...gGgG...','...gGG....','....gG....','....g.....']]},
  mesale_ic:{pal:{r:'#ff6a2e',f:'#ffb02e',w:'#8a5a32'},frames:[['...r....','..rfr...','..fff...','...w....','...w....','...w....','...w....','........']]},
  silah:{pal:{s:'#d8dee8',S:'#8a95a8',h:'#7a4f2a',y:'#e8b93c'},frames:[['.......ss.','......sSs.','.....sSs..','....sSs...','.y.sSs....','..yys.....','..hy......','.h.y......','h.........','..........']]},
  kask:{pal:{a:'#8a95a8',A:'#c8d0dc',k:'#4a5468',r:'#c0392b'},frames:[['....rr....','..kkrrkk..','.kAAAAAAk.','kAAAAAAAAk','kAaaaaaaAk','kAk....kAk','kAk....kAk','.k......k.']]},
  cizme:{pal:{b:'#6b4325',B:'#a86a38',k:'#2a1a0e'},frames:[['..kkk.....','..kBk.....','..kBk.kkk.','..kBk.kBk.','.kBBk.kBk.','kBBBk.kBk.','kbbbkkBBk.','kkkk.kBBBk','.....kbbbk','.....kkkkk']]},
  govde:{pal:{a:'#8a95a8',A:'#c8d0dc',k:'#4a5468'},frames:[['..k....k..','.kAk..kAk.','kAAAkkAAAk','kAAAAAAAAk','.kAAaaAAk.','.kAAAAAAk.','.kAAaaAAk.','.kAAAAAAk.','..kkkkkk..']]},
  tilsim:{pal:{k:'#3a2412',c:'#6fd3ff',C:'#e8fbff',y:'#e8b93c'},frames:[['....yy....','...y..y...','...y..y...','....yy....','...kcck...','..kcCCck..','..kcCCck..','...kcck...','....kk....']]},
};
export const SPR = { ...BASE_SPR, ...NEW_SPR, chest_tahta: BASE_SPR.chest, chest_demir: BASE_SPR.ichest, chest_altin: NEW_SPR.achest };

// Alet ikonları: 3 tür × 4 kademe (palet değişimi)
const TIER_PAL = [{m:'#a86a38',M:'#d89a58'},{m:'#7a7a88',M:'#b8b8c6'},{m:'#c8743a',M:'#f0a060'},{m:'#6a7488',M:'#c8d0dc'}];
const TOOL_ROWS = {
  balta:['....mmm...','...mMMMm..','...mMMMh..','....mm.h..','......h...','.....h....','....h.....','...h......','..h.......','..........'],
  kazma:['..mmmmmm..','.mMMMMMMm.','m...hh...m','....h.....','....h.....','....h.....','....h.....','....h.....','....h.....','..........'],
  kilic:['........M.','.......MM.','......MM..','.....MM...','....MM....','.y.MM.....','..yM......','..hy......','.h..y.....','..........'],
};
for (const [k, rows] of Object.entries(TOOL_ROWS)) TIER_PAL.forEach((p, t) => { SPR[`${k}_t${t}`] = { pal: { ...p, h: '#6b4325', y: '#e8b93c' }, frames: [rows] }; });

export function texFrom(rows, pal) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length, c = document.createElement('canvas');
  c.width = w; c.height = h; const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
}
export function registerTextures(scene) {
  for (const k in SPR) SPR[k].frames.forEach((f, i) => { if (!scene.textures.exists(k + i)) scene.textures.addCanvas(k + i, texFrom(f, SPR[k].pal)); });
}
// HTML arayüz için küçük ikon (canvas → dataURL)
const iconCache = {};
export function iconURL(key) {
  if (!iconCache[key]) { const s = SPR[key]; iconCache[key] = s ? texFrom(s.frames[0], s.pal).toDataURL() : ''; }
  return iconCache[key];
}

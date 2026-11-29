# Ada oyunu (çalışma adı)

Denizin ortasında küçük bir adada başlarsın. Ağaç keser, taş kırar, alet üretirsin; topladığın gök taşlarıyla denizden yeni topraklar yükseltirsin.
Gece karanlık çöker ve ışığın olmadığı yerlerde canavarlar doğar: meşalelerle üssünü koru, canavarlardan düşen sandıklarla güçlen.

**Oyna:** https://unalarda013-svg.github.io/Ada-oyunu/ (GitHub Pages açıldıktan sonra)

## Tuşlar
| Tuş | Ne yapar |
|---|---|
| WASD / ok tuşları | Yürü (kaynakların yanında dur: kendiliğinden toplar; canavarlara kendiliğinden vurur) |
| Boşluk | Yuvarlan (kısa süre hasar almazsın) |
| T | Meşale dik (2 odun) |
| C | Üretim |
| I | Çanta ve ekipman |
| K | Yetenek ağacı |
| E (kıyıda) | Denizden toprak yükselt |
| M | Ses aç/kapat |
| Esc | Menü / kapat |

Oyun tarayıcıda otomatik kaydedilir. Test için kısa gün döngüsü: adresin sonuna `?hizli` ekle.

## Geliştirme
- Kurallar: `src/logic/`, veriler: `src/data/`, oyun ekranı: `src/game/`, arayüz: `src/ui/`
- Birim testleri: `npm test` · Tarayıcı testleri: `node e2e/smoke.mjs`, `night.mjs`, `panels.mjs`, `audio.mjs`, `save.mjs`, `firstminutes.mjs`
- İlk deneme sürümü: `deneme/index.html` · Tasarım: `docs/superpowers/specs/2026-11-29-ada-oyunu-design.md`

# Ada oyunu: proje talimatları

## Proje
Tarayıcıda oynanan, uzun soluklu bir "topla, üret, toprak aç, genişle" oyunu (isim henüz yok).
- Tasarım: `docs/superpowers/specs/2026-11-29-ada-oyunu-design.md`. Yeni işten önce oku; kullanıcıyla kararlaştırılanları değiştirme.
- Teknik: Phaser 3 (`vendor/phaser-3.80.1.min.js`), derleme adımı yok, düz JS modülleri, GitHub Pages ile yayın.
- Çizimler kodda piksel dizileri olarak tanımlı (hazır çizim sitelerine bu ortamdan ulaşılamıyor). Palet tutarlı kalmalı.
- `deneme/`: ilk deneme sürümü (referans; kullanıcı beğendi).
- Şimdilik sadece bilgisayar (klavye). Telefon sonra.
- Başka bir oyunun adını, karakterlerini, çizimlerini, haritasını ya da kendine özgü görünüşünü kopyalama. Tür ve mekanikler serbest.

## İletişim
- Kullanıcıyla Türkçe, sade ve teknik olmayan bir dille konuş. Kullanıcı oyunu oynar ve geri bildirim verir; her sürümü oynanabilir bir linkle teslim et.

## Doğrulama
- Oyun kuralları ve veriler (tarifler, eşyalar, yetenekler, düşme tabloları) ayrı modüllerde ve `node --test` ile birim testli.
- Her sürümde Playwright ile tarayıcıda otomatik oynatma testi: açılıyor mu, konsol hatası var mı, ilk dakikaların ilerlemesi akıyor mu.

## Beceriler (.claude/skills)
- Yeni özellik / büyük değişiklik: `brainstorming` → `writing-plans` → `executing-plans` veya `subagent-driven-development`
- Hata ayıklama: `systematic-debugging` · Test önce: `test-driven-development` · Bitirmeden önce: `verification-before-completion`
- Arayüz: `frontend-design`, `impeccable` · Tarayıcıda test: `webapp-testing`
- Kısa cevap modu: kullanıcı `/i-have-adhd` yazınca
Küçük, tek adımlı işlerde süreç becerilerini zorla çalıştırma.

Kaynaklar: obra/superpowers (MIT), anthropics/skills (Apache 2.0), pbakaus/impeccable (Apache 2.0), ayghri/i-have-adhd (MIT). Lisanslar `.claude/lisanslar/` içinde.

---

<!-- Kaynak: github.com/multica-ai/andrej-karpathy-skills (CLAUDE.md), değiştirilmeden alındı -->

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

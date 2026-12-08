# AGENTS.md

**TÜR KURALI:** Kanalda 4 ayrı içerik türü var (1 bağımsız reel · 2 uzun video · 3 promo story · 4 özet reel). Her görevde önce `MASTER-KURALLAR.md` §0.2'ye göre türü belirle, cevabın ilk satırında yaz, sadece o türün referansını ve kurallarını uygula (`referans/turler/`).

**ÖNCELİK KURALI:** Her yeni video görevinde İLK OLARAK `MASTER-KURALLAR.md` dosyasını oku ve uygula. `MASTER-KURALLAR.md` bu repodaki (`SKILL.md`, `STIL_KITABI.md`, `analiz/`) tüm kuralların ÜZERİNDEDİR; çelişen bir repo kuralı varsa `MASTER-KURALLAR.md` geçerlidir ve her üretimin başında "Çelişki Notu" olarak kısaca bildirilir.

This repository is a skill for making vertical story Shorts in the "egg-head" style (three.js + Canvas 2D + puppeteer frame capture).

Before doing anything, read `MASTER-KURALLAR.md` first, then `SKILL.md` and follow the workflow, rules, and known pitfalls.
Then read `STIL_KITABI.md` and the report in `analiz/` for whatever you are about to build.

- The old sample story is `stories/is-odasi/` (finished video: `ornek/is-odasi.mp4`). For new work copy the reference story of the content type instead (MASTER §0.2: batik-maliyet / goruldu-v2 / goruldu-story / goruldu-reel).
- New stories go in `stories/<name>/`. The user gives the topic and, later, their recorded voice file.
- Setup: `cd engine && npm install`, `pip install -r requirements.txt`, ffmpeg and Google Chrome (or set `CHROME_PATH`).
- Reply to the user in their language (usually Turkish).

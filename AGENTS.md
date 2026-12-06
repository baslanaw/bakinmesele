# AGENTS.md

**ÖNCELİK KURALI:** Her yeni video görevinde İLK OLARAK `MASTER-KURALLAR.md` dosyasını oku ve uygula. `MASTER-KURALLAR.md` bu repodaki (`SKILL.md`, `STIL_KITABI.md`, `analiz/`) tüm kuralların ÜZERİNDEDİR; çelişen bir repo kuralı varsa `MASTER-KURALLAR.md` geçerlidir ve her üretimin başında "Çelişki Notu" olarak kısaca bildirilir.

This repository is a skill for making vertical story Shorts in the "egg-head" style (three.js + Canvas 2D + puppeteer frame capture).

Before doing anything, read `MASTER-KURALLAR.md` first, then `SKILL.md` and follow the workflow, rules, and known pitfalls.
Then read `STIL_KITABI.md` and the report in `analiz/` for whatever you are about to build.

- The sample story is `stories/is-odasi/` (finished video: `ornek/is-odasi.mp4`). Copy it to start a new story.
- New stories go in `stories/<name>/`. The user gives the topic and, later, their recorded voice file.
- Setup: `cd engine && npm install`, `pip install -r requirements.txt`, ffmpeg and Google Chrome (or set `CHROME_PATH`).
- Reply to the user in their language (usually Turkish).

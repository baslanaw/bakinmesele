# score.py — "Mavi Tik" (Görüldü v3 için özel, yeni bestelenmiş prosedürel parça). engine/audio/mix.py bu dosyayı
# bulursa manifestteki şablon skor yerine bunu kullanır. Kesintisiz loop (MASTER §17.10): pad + Rhodes katmanı HİÇ susmaz;
# enerji eğrisi anlatının doruklarında (dışlanma, kuleler, alarmlar) katman ekleyerek yükselir, sakin yerlerde iner.
# Motif: mesaj tiki gibi iki kısa çan notası (✓✓). Re minör, 84 BPM, 8 ölçülük döngü. Sonda Dm(add9) ile çözülür.
import numpy as np


def build(DUR, SR, H):
    band, env_ad, put = H['band'], H['env_ad'], H['put']
    rng = np.random.default_rng(2612)
    N = int(DUR * SR)
    music = np.zeros(N)
    BPM = 84.0
    beat = 60.0 / BPM
    bar = beat * 4
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

    # 8 ölçülük ilerleme (MIDI): Dm9 | Bbmaj7 | Fmaj7/A | C(add9) | Gm9 | Bbmaj7 | Gm7 | A7sus4→A7
    PROG = [
        (38, [50, 53, 57, 60, 64]), (34, [50, 53, 57, 58, 62]), (33, [48, 53, 57, 60, 64]), (36, [48, 52, 55, 62, 64]),
        (31, [50, 53, 55, 58, 62]), (34, [50, 53, 57, 58, 62]), (31, [50, 53, 55, 58, 65]), (33, [52, 55, 57, 62, 64]),
    ]
    # enerji eğrisi (zaman, 0..1) — anlatının duygu haritası
    EK = [(0, .42), (14, .5), (16, .6), (26, .62), (41.5, .52), (58, .6), (66, .76), (74, .72), (90, .88), (94, .6), (115, .58),
          (126, .7), (136.9, .52), (150, .7), (160, .8), (171.7, .6), (180, .92), (190.4, .66), (208, .76), (221, .74), (228.6, .58),
          (237, .72), (240.8, .58), (258, .74), (270, .86), (275.3, .6), (284, .76), (296.2, .5), (312, .7), (315.9, .6), (329, .52),
          (336.4, .42), (349, .55), (357.3, .66), (368, .76), (375.5, .6), (384.5, .92), (392, .64), (397.2, .48), (415.4, .55),
          (432, .7), (446, .82), (448.3, .92), (452.8, .66), (468, .8), (480, .74), (DUR, .6)]
    et, ev = np.array([p[0] for p in EK]), np.array([p[1] for p in EK])
    energy = lambda t: float(np.interp(t, et, ev))
    gate = lambda e, a, b: float(np.clip((e - a) / (b - a), 0, 1)) ** 1.5  # katman açılışı yumuşak
    ALARMS = [(180.2, 190.0), (384.5, 391.8), (448.2, 452.6)]

    def pad_chord(notes, dur, amp):
        n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for m in notes:
            f = hz(m - 12)
            for d in (1, 1.003, .997):
                x += ((t * f * d + rng.random()) % 1 * 2 - 1)
        x = band(x, 60, 1100) / (len(notes) * 3)
        fade = np.minimum(1, np.minimum(t / .9, (dur - t) / .9))     # her ölçü komşusuyla 0.9 sn örtüşür: kesintisiz
        return x * fade * amp

    def rhodes(f, dur, vel):
        n = int(dur * SR); t = np.arange(n) / SR
        bell = np.sin(2 * np.pi * f * 7.02 * t) * np.exp(-t * 12) * .18
        body = np.sin(2 * np.pi * f * t + .6 * np.sin(2 * np.pi * f * t) * np.exp(-t * 3)) + .25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 2)
        trem = 1 + .12 * np.sin(2 * np.pi * 4.6 * t)
        return (body + bell) * trem * env_ad(n, .004, dur * .5) * vel * .22

    def bell(f, dur=1.2, vel=1.0):
        n = int(dur * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 11)) * env_ad(n, .002, .38) * vel * .16

    def sub(f, dur, vel):
        n = int(dur * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * f * t) + .18 * np.sin(2 * np.pi * f * 2 * t)) * np.minimum(1, t / .015) * np.exp(-t / (dur * .7)) * np.minimum(1, (dur - t) / .05) * vel * .5

    def kick(vel):
        n = int(.35 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * (52 + 70 * np.exp(-t * 28)) * t) * env_ad(n, .001, .12) * vel * .55

    def hat(vel, open_=False):
        n = int((.18 if open_ else .05) * SR)
        return band(rng.standard_normal(n), 6000, 14000) * env_ad(n, .0005, .06 if open_ else .012) * vel * .16

    def rim(vel):
        n = int(.08 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 1650 * t) * .5 + band(rng.standard_normal(n), 1800, 6000) * .5) * env_ad(n, .0005, .02) * vel * .22

    def ostinato(f, dur, vel):  # alarm anlarında gergin yaylı darbe
        n = int(dur * SR); t = np.arange(n) / SR
        saw = ((t * f) % 1 * 2 - 1) + ((t * f * 1.006) % 1 * 2 - 1)
        return band(saw, 300, 3200) * env_ad(n, .01, dur * .4) * vel * .09

    nbars = int(np.ceil(DUR / bar)) + 1
    for b in range(nbars):
        t0 = b * bar
        if t0 >= DUR: break
        root, ch = PROG[b % 8]
        e = energy(t0 + bar / 2)
        # 1) pad: her zaman (min %55)
        put(music, max(0, t0 - .45), pad_chord(ch, bar + .9, .55 + .45 * e))
        # 2) Rhodes: 1. vuruş + 2.5 + (yüksek enerjide) 4. vuruş — her zaman çalar, enerjiyle güçlenir
        hits = [(0, 1.0), (1.5, .7)] + ([(3, .55)] if e > .6 else [])
        for off, v in hits:
            tt = t0 + off * beat
            for i, m in enumerate(ch[1:]):
                put(music, tt + i * .012, rhodes(hz(m), beat * 2.2, v * (.6 + .5 * e) * (1 - .1 * i)))
        # 3) bas
        gb = gate(e, .45, .62)
        if gb > 0:
            put(music, t0, sub(hz(root), beat * 1.8, gb))
            put(music, t0 + 2.5 * beat, sub(hz(root + (7 if b % 2 else 12)), beat * 1.2, gb * .7))
        # 4) ritim: hat 8'lik (enerji .55+), kick + rim (enerji .66+)
        gh, gk = gate(e, .52, .7), gate(e, .64, .82)
        for i in range(8):
            tt = t0 + i * beat / 2 + (.018 if i % 2 else 0)            # hafif swing
            if gh > 0: put(music, tt, hat((.55 if i % 2 else .85) * gh, open_=(i == 7 and b % 2 == 1)))
        if gk > 0:
            put(music, t0, kick(gk)); put(music, t0 + 2.5 * beat, kick(gk * .6))
            put(music, t0 + beat, rim(gk)); put(music, t0 + 3 * beat, rim(gk))
        # 5) ✓✓ motifi: her 2 ölçüde bir, ölçü sonunda iki kısa çan (mesaj tiki gibi)
        if b % 2 == 1:
            put(music, t0 + 3 * beat, bell(hz(81)), .55 + .35 * e); put(music, t0 + 3.5 * beat, bell(hz(86)), .5 + .35 * e)
        # 6) melodi kancası (enerji .7+): 4 notalık cevapsız soru cümlesi, son nota askıda kalır
        gm = gate(e, .68, .85)
        if gm > 0 and b % 4 in (0, 2):
            mel = [74, 72, 69, 70] if b % 8 < 4 else [74, 76, 77, 76]
            for i, m in enumerate(mel):
                put(music, t0 + (0.5 + i * .75) * beat, bell(hz(m), 1.4, .9), gm * .55)
        # 7) alarm anları: gergin 16'lık ostinato
        for a0, a1 in ALARMS:
            if a0 - bar < t0 < a1:
                for i in range(16):
                    tt = t0 + i * beat / 4
                    if a0 <= tt < a1: put(music, tt, ostinato(hz(62 + (3 if i % 4 == 2 else 0)), beat / 4 * .95, 1.0 - .4 * (i % 2)))

    # son: Dm(add9) çözülüşü + yumuşak çıkış (müzik videonun son karesine kadar sürer)
    tail = DUR - 3.2
    put(music, tail, pad_chord([50, 53, 57, 62, 64], 3.4, .9))
    for i, m in enumerate([62, 65, 69, 76]):
        put(music, tail + .05 + i * .14, rhodes(hz(m), 3.0, .8))
    put(music, tail + .6, bell(hz(81)), .6); put(music, tail + .9, bell(hz(86)), .55)
    tt = np.arange(N) / SR
    music *= np.clip((DUR - tt) / 2.2, 0, 1) ** .7                    # yalnız son 2.2 sn sönümlenir
    music *= np.clip(tt / 1.2, 0, 1)                                   # ilk 1.2 sn yumuşak giriş
    return music

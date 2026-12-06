# mix.py — 1847 El Yıkama Skandalı & Semmelweis Refleksi için özgün 1847 Viyana oda müziği, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/semmelweis-refleksi/audio/mix.py stories/semmelweis-refleksi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(18470515)

def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def save(p, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(p)],
                   input=st.astype(np.float32).tobytes(), check=True)

def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))

def put(buf, t, x, g=1.0):
    i = int(round(t * SR))
    if i < 0:
        x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if i < len(buf) and j > i:
        buf[i:j] += x[:j - i] * g

# ---------------- Özgün Enstrümanlar: 1847 Viyana Oda Müziği (Pizzicato + Fortepiano + Çello + Kristal Çan + Oda Timpanisi)
def pizz(freq, dur=0.32):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.48 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 14)
         + 0.22 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 22))
    return band(x, 140, 3800) * env_ad(n, 0.002, dur * 0.24) * 0.44

def fortepiano(freq, dur=0.85):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.42 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 6.5)
         + 0.20 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 11.0)
         + 0.10 * np.sin(8 * np.pi * freq * t) * np.exp(-t * 16.0))
    return band(x, 110, 4200) * env_ad(n, 0.003, dur * 0.42) * 0.36

def cello(freq, dur=2.2):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1.0 + 0.006 * np.sin(2 * np.pi * 5.2 * t)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    x = np.sin(ph) + 0.44 * np.sin(2 * ph) + 0.22 * np.sin(3 * ph) + 0.10 * np.sin(4 * ph)
    env = np.minimum(1, t / 0.28) * np.minimum(1, (dur - t) / 0.48)
    return band(x, 65, 1450) * np.maximum(0, env) * 0.24

def glass_bell(freq, dur=0.95):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2.756 * t) * np.exp(-t * 8)
    return band(x, 380, 6200) * env_ad(n, 0.002, dur * 0.34) * 0.26

def timpani(freq=73.4, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    f = freq * (1 + 0.14 * np.exp(-t * 18))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(2 * np.pi * 1.5 * np.cumsum(f) / SR) * np.exp(-t * 10)
    return band(x, 45, 320) * env_ad(n, 0.004, 0.16) * 0.48

def tick_perc(dur=0.05):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 2800, 7500) * env_ad(n, 0.001, 0.012) * 0.18

HZ = {
    'C2': 65.4, 'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'Bb2': 116.5, 'B2': 123.5,
    'C3': 130.8, 'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1,
    'C4': 261.6, 'C#4': 277.2, 'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.2,
    'C5': 523.3, 'D5': 587.3, 'E5': 659.3, 'F5': 698.5,
}

music = np.zeros(N)
beat = 60.0 / 118.0  # 118 bpm (0.508s/beat) — canlı Viyana oda müziği nabzı

# Bölüm 1: Hook (0.00..4.36s) — Meraklı, keskin Viyana pizzicato & fortepiano açılışı
hook_pizz = ['D4', 'A4', 'F4', 'E4', 'D4', 'Bb4', 'A4', 'G4']
put(music, 0.0, cello(HZ['D2'], 4.45), 0.34)
t = 0.0; k = 0
while t < 4.32:
    put(music, t, pizz(HZ[hook_pizz[k % len(hook_pizz)]], 0.30), 0.50)
    if k % 2 == 0:
        put(music, t, timpani(HZ['D2' if k % 4 == 0 else 'A2'], 0.38), 0.40)
    else:
        put(music, t, tick_perc(), 0.28)
    t += beat * 0.5; k += 1

# Bölüm 2: 1847 İki Klinik & Otopsi (4.36..16.84s) — Viyana vals/oda gerilimi (%18 tırmanışı!)
b2_chords = [('D2', 'D4', 'F4', 'A4'), ('Bb2', 'D4', 'F4', 'Bb4'), ('G2', 'D4', 'G4', 'Bb4'), ('A2', 'C#4', 'E4', 'A4')]
bar = 0
while t < 16.82:
    bn, n1, n2, n3 = b2_chords[bar % len(b2_chords)]
    tension = np.clip((t - 4.36) / 12.0, 0, 1)
    put(music, t, cello(HZ[bn], beat * 3.2), 0.28 + 0.14 * tension)
    put(music, t, fortepiano(HZ[n1], 0.72), 0.34)
    put(music, t + beat * 0.5, pizz(HZ[n2], 0.28), 0.40)
    put(music, t + beat * 1.0, fortepiano(HZ[n3], 0.65), 0.36)
    put(music, t + beat * 1.5, pizz(HZ[n2], 0.28), 0.38 + 0.12 * tension)
    put(music, t + beat * 2.0, pizz(HZ[n3], 0.30), 0.42)
    put(music, t + beat * 2.5, tick_perc(), 0.30)
    t += beat * 3.0; bar += 1

# Bölüm 3: Klorlu Çözelti & %1 Çakılması (16.84..22.00s) — F majöre açılan umutlu, aydınlık zafer!
b3_notes = ['F4', 'A4', 'C5', 'A4', 'Bb4', 'D5', 'C5', 'F5', 'C5', 'A4']
put(music, 16.84, cello(HZ['F2'], 5.2), 0.30)
j = 0
while t < 21.95:
    nt = b3_notes[j % len(b3_notes)]
    put(music, t, fortepiano(HZ[nt], 0.78), 0.42)
    if j % 2 == 0:
        put(music, t, glass_bell(HZ[nt], 0.80), 0.30)
        put(music, t, timpani(HZ['F2' if j % 4 == 0 else 'C2'], 0.36), 0.32)
    t += beat * 0.5; j += 1

# Bölüm 4: Tıp Akademisi Alayı (22.00..26.55s) — İronik staccato fortepiano & pizzicato
irony = ['G4', 'Bb4', 'D5', 'C#4', 'A4', 'G4', 'F4', 'E4']
j = 0
put(music, 22.0, cello(HZ['G2'], 4.6), 0.30)
while t < 26.52:
    put(music, t, pizz(HZ[irony[j % len(irony)]], 0.26), 0.48)
    if j % 2 == 0:
        put(music, t, fortepiano(HZ[irony[j % len(irony)]], 0.45), 0.34)
    t += beat * 0.5; j += 1

# Bölüm 5: 1865 Döbling Trajik Son (26.55..31.15s) — Dingin, hüzünlü yaylı çello & yumuşak fortepiano
put(music, 26.55, cello(HZ['D2'], 4.7), 0.42)
put(music, 26.60, cello(HZ['A3'], 2.4), 0.24)
put(music, 28.80, cello(HZ['F3'], 2.4), 0.24)
for st, nt in [(26.7, 'D4'), (27.6, 'F4'), (28.5, 'E4'), (29.4, 'D4'), (30.2, 'A3')]:
    put(music, st, fortepiano(HZ[nt], 1.15), 0.30)

# Bölüm 6: Semmelweis Refleksi & Soru (31.15..44.74s) — Zeki, berrak psikoloji nabzı
t = 31.38; k = 0
psy_mel = ['D4', 'F4', 'A4', 'G4', 'E4', 'A4', 'Bb4', 'A4', 'F4', 'E4', 'D4', 'C5']
psy_bass = ['D2', 'Bb2', 'G2', 'A2']
while t < 44.65:
    if k % 8 == 0:
        put(music, t, cello(HZ[psy_bass[(k // 8) % len(psy_bass)]], beat * 4.0), 0.24)
    put(music, t, pizz(HZ[psy_mel[k % len(psy_mel)]], 0.30), 0.46)
    if k % 4 == 0:
        put(music, t, fortepiano(HZ[psy_mel[k % len(psy_mel)]], 0.70), 0.32)
        put(music, t, timpani(HZ['D2' if k % 8 == 0 else 'A2'], 0.34), 0.30)
    elif k % 4 == 2:
        put(music, t, glass_bell(HZ['A4' if k % 8 == 2 else 'D5'], 0.65), 0.20)
    t += beat * 0.5; k += 1

# Bölüm 7: Loop Kapanışı (44.74..DUR) — Yumuşakça başlangıçtaki D minör Hook akoruna bağlanır!
put(music, 44.74, cello(HZ['D2'], DUR - 44.68), 0.26)
for st, nt in [(44.85, 'A4'), (45.65, 'F4'), (46.45, 'E4'), (47.20, 'D4')]:
    if st < DUR - 0.15:
        put(music, st, pizz(HZ[nt], 0.36), 0.36)

# Kusursuz ses loop'u: baş ve sonda 40ms yumuşak zarf (tıklama sıfır!)
fade_n = int(0.04 * SR)
music[:fade_n] *= np.linspace(0.55, 1.0, fade_n)
music[-fade_n:] *= np.linspace(1.0, 0.55, fade_n)

# ---------------- Olaya Bağlı SFX'ler (CUES ile birebir hizalı!)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = band(rng.standard_normal(n), 280, 2600)
    env = np.sin(np.pi * tt / dur) ** 1.4
    sweep = np.sin(2 * np.pi * np.cumsum(190 + 620 * np.sin(np.pi * tt / dur)) / SR) * 0.14
    return (noise * 0.55 + sweep) * env * 0.68

def sfx_hit(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (125 * np.exp(-tt * 14) + 46) * tt) * env_ad(n, 0.002, 0.16)
    crisp = band(rng.standard_normal(n), 900, 3800) * env_ad(n, 0.001, 0.03) * 0.45
    return (sub * 0.85 + crisp) * 0.72

def sfx_chart_rise(dur=1.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 220 + 440 * (tt / dur) ** 1.6
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return band(x, 180, 2400) * np.sin(np.pi * tt / dur) ** 0.7 * 0.32

def sfx_footsteps(dur=2.30):
    n = int(dur * SR); out = np.zeros(n)
    t0 = 0.0; i = 0
    while t0 < dur - 0.12:
        m = int(0.08 * SR); tt = np.arange(m) / SR
        st = (np.sin(2 * np.pi * (115 + (i % 2) * 18) * np.exp(-tt * 22) * tt)
              + 0.45 * band(rng.standard_normal(m), 380, 2100)) * env_ad(m, 0.002, 0.028)
        put(out, t0, st, 0.42)
        t0 += 0.28; i += 1
    return out

def sfx_water_wash(dur=1.80):
    # Klorlu su dökülmesi + köpük/damla tınıları
    n = int(dur * SR); tt = np.arange(n) / SR
    wash = band(rng.standard_normal(n), 650, 4200) * (0.55 + 0.45 * np.sin(2 * np.pi * 3.8 * tt))
    wash *= np.sin(np.pi * tt / dur) ** 0.6 * 0.34
    for i in range(7):
        m = int(0.07 * SR); t2 = np.arange(m) / SR
        drop = np.sin(2 * np.pi * (740 + i * 95 + 280 * t2 / 0.07) * t2) * env_ad(m, 0.002, 0.022)
        put(wash, 0.12 + i * 0.22, drop, 0.24)
    return wash

def sfx_drop_win(dur=0.85):
    # Hızlı iniş swish + parlak F majör başarı çanı!
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 780 * np.exp(-tt * 7.5) + 140
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.14) * 0.48
    win = (np.sin(2 * np.pi * 698.5 * tt) + 0.6 * np.sin(2 * np.pi * 880.0 * tt) + 0.5 * np.sin(2 * np.pi * 1046.5 * tt))
    win *= np.where(tt > 0.14, env_ad(n, 0.02, 0.34), 0.0) * 0.34
    return sw + win

def sfx_scoff_laugh(dur=1.10):
    n = int(dur * SR); out = np.zeros(n)
    for i, f0 in enumerate([310, 275, 250]):
        m = int(0.22 * SR); tt = np.arange(m) / SR
        ha = (np.sin(2 * np.pi * f0 * tt) * 0.32 + band(rng.standard_normal(m), 520, 2000) * 0.55) * env_ad(m, 0.015, 0.075)
        put(out, i * 0.24, ha, 0.40)
    return out

def sfx_reject_x(dur=0.60):
    n = int(dur * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (105 * np.exp(-tt * 14) + 42) * tt) * env_ad(n, 0.002, 0.18)
    buzz = (np.sin(2 * np.pi * 196 * tt) + 0.7 * np.sin(2 * np.pi * 207 * tt)) * env_ad(n, 0.004, 0.14) * 0.32
    return (boom * 0.8 + buzz) * 0.72

def sfx_door_close(dur=0.70):
    n = int(dur * SR); tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (82 * np.exp(-tt * 12) + 34) * tt) * env_ad(n, 0.003, 0.20)
    latch = band(rng.standard_normal(n), 800, 3200) * env_ad(n, 0.001, 0.025) * 0.42
    return (thud * 0.90 + latch) * 0.68

def sfx_shimmer(dur=0.90):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 880 * tt) + 0.5 * np.sin(2 * np.pi * 1174.7 * tt) + 0.35 * np.sin(2 * np.pi * 1760 * tt)
    return x * env_ad(n, 0.03, dur * 0.34) * 0.24

def sfx_shield_hit(dur=0.62):
    # Kanıt kartının ego kalkanından sekmesi: kristal çarpma + geri sekme tınısı!
    n = int(dur * SR); tt = np.arange(n) / SR
    ping = (np.sin(2 * np.pi * 620 * tt) + 0.55 * np.sin(2 * np.pi * 980 * tt)) * env_ad(n, 0.002, 0.16)
    boing = np.sin(2 * np.pi * (340 - 110 * tt / dur) * tt) * env_ad(n, 0.01, 0.22) * 0.35
    return (ping * 0.55 + boing) * 0.55

def sfx_curious_pop(dur=0.50):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 420 + 360 * (1 - np.exp(-tt * 14))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.15) * 0.42

SFX_MAP = {
    'whoosh': sfx_whoosh, 'hit': sfx_hit, 'chart_rise': sfx_chart_rise,
    'footsteps': sfx_footsteps, 'water_wash': sfx_water_wash, 'drop_win': sfx_drop_win,
    'scoff_laugh': sfx_scoff_laugh, 'reject_x': sfx_reject_x, 'door_close': sfx_door_close,
    'shimmer': sfx_shimmer, 'shield_hit': sfx_shield_hit, 'curious_pop': sfx_curious_pop,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.78)

# ---------------- Anlatım + Ducking + Miks (anlatım > efekt > müzik, -14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.56 * active

# Vokal efekt anlarında ekstra ducking: [sighs] 30.80..31.48s ve [whispers] 44.75..47.70s!
duck[int(30.80 * SR):min(N, int(31.48 * SR))] *= 0.34
duck[int(44.75 * SR):min(N, int(47.70 * SR))] *= 0.45

v_rms = np.sqrt(np.mean(v ** 2) + 1e-12)
m_rms = np.sqrt(np.mean(music ** 2) + 1e-12)
s_rms = np.sqrt(np.mean(sfx ** 2) + 1e-12)

music_scaled = music * (v_rms / m_rms) * 0.16 * duck
sfx_scaled   = sfx   * (v_rms / s_rms) * 0.24

save(story / 'audio' / 'music.wav', music_scaled)
save(story / 'audio' / 'sfx.wav', sfx_scaled)
raw_mix = story / 'audio' / 'mix_raw.wav'
final_mix = story / 'audio' / 'mix.wav'
save(raw_mix, v + music_scaled + sfx_scaled)

subprocess.run([
    'ffmpeg', '-y', '-v', 'error', '-i', str(raw_mix),
    '-af', 'loudnorm=I=-14:TP=-2.3:LRA=9',
    '-ar', str(SR), '-ac', '2', str(final_mix)
], check=True)
raw_mix.unlink(missing_ok=True)
print('OK mix ->', final_mix)

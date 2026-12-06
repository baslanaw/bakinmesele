# mix.py — Gottman'ın "Dört Atlısı" (1990'lar Aşk Laboratuvarı) için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/gottman-dort-atlisi/audio/mix.py stories/gottman-dort-atlisi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(19920415)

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

# ---------------- Özgün 1990'lar Psikoloji Laboratuvarı Enstrümanları (Rhodes + Vibrafon + Kalp Atışı Bas + Analog Pad)
def rhodes(freq, dur=1.25):
    n = int(dur * SR); t = np.arange(n) / SR
    trem = 1.0 + 0.10 * np.sin(2 * np.pi * 4.4 * t)
    bell_ov = 0.28 * np.sin(2 * np.pi * freq * 7.0 * t) * np.exp(-t * 22.0)
    body = np.sin(2 * np.pi * freq * t) + 0.30 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 5.0)
    return band((body + bell_ov) * trem, 100, 4200) * env_ad(n, 0.004, dur * 0.55) * 0.34

def vibe(freq, dur=0.72):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1.0 + 0.08 * np.sin(2 * np.pi * 5.6 * t)
    x = np.sin(2 * np.pi * freq * t) + 0.24 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 14.0)
    return band(x * vib, 180, 5200) * env_ad(n, 0.003, dur * 0.36) * 0.36

def pluck(freq, dur=0.28):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 18) + 0.20 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 26)
    return band(x, 160, 3600) * env_ad(n, 0.002, dur * 0.26) * 0.40

def pulse_bass(freq=92.5, dur=0.38):
    n = int(dur * SR); t = np.arange(n) / SR
    f = freq * (1.0 + 0.08 * np.exp(-t * 20))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.32 * np.sin(2 * ph) * np.exp(-t * 9)
    return band(x, 42, 340) * env_ad(n, 0.004, 0.16) * 0.48

def warm_pad(freqs, dur=2.8):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        x += np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * (f * 1.003) * t) + 0.14 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / 0.38) * np.minimum(1, (dur - t) / 0.55)
    return band(x / max(len(freqs), 1), 90, 1800) * np.maximum(0, env) * 0.24

def soft_hat(dur=0.045):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 4200, 9600) * env_ad(n, 0.001, 0.011) * 0.16

HZ = {
    'E2': 82.4, 'F#2': 92.5, 'G#2': 103.8, 'A2': 110.0, 'B2': 123.5, 'C#3': 138.6, 'D3': 146.8,
    'E3': 164.8, 'F#3': 185.0, 'G#3': 207.7, 'A3': 220.0, 'B3': 246.9,
    'C#4': 277.2, 'D4': 293.7, 'E4': 329.6, 'F#4': 370.0, 'G#4': 415.3, 'A4': 440.0, 'B4': 493.9,
    'C#5': 554.4, 'D5': 587.3, 'E5': 659.3, 'F#5': 740.0,
}

music = np.zeros(N)
beat = 60.0 / 114.0  # 114 bpm — modern psikoloji & 90'lar laboratuvar nabzı

# Bölüm 1: Hook (0.00..6.64s) — Meraklı vibrafon + EKG kalp atışı nabzı (F# minör)
put(music, 0.0, warm_pad([HZ['F#3'], HZ['A3'], HZ['C#4']], 6.7), 0.28)
hook_v = ['F#4', 'C#5', 'A4', 'B4', 'C#5', 'A4', 'G#4', 'F#4']
t = 0.0; k = 0
while t < 6.55:
    put(music, t, vibe(HZ[hook_v[k % len(hook_v)]], 0.52), 0.42)
    if k % 2 == 0:
        put(music, t, pulse_bass(HZ['F#2' if k % 4 == 0 else 'C#3'], 0.34), 0.44)
        put(music, t + 0.14, pulse_bass(HZ['F#2'], 0.22), 0.22)  # kalp atışı "lub-dub"!
    else:
        put(music, t, soft_hat(), 0.26)
    t += beat * 0.5; k += 1

# Bölüm 2: 1990'lar Aşk Laboratuvarı & Dört Atlı (6.64..14.18s) — Sıcak Rhodes akorları + canlı ritim
lab_chords = [
    ('F#2', ['F#3', 'A3', 'C#4', 'E4']),
    ('D3',  ['D3',  'F#3', 'A3', 'C#4']),
    ('B2',  ['B2',  'D3',  'F#3', 'A3']),
    ('C#3', ['C#3', 'E3',  'G#3', 'B3']),
]
t = 6.64; bar = 0
while t < 14.10:
    bn, ch = lab_chords[bar % len(lab_chords)]
    for i, nt in enumerate(ch):
        put(music, t + i * 0.03, rhodes(HZ[nt], beat * 2.4), 0.26)
    put(music, t, pulse_bass(HZ[bn], 0.40), 0.42)
    put(music, t + beat * 0.5, pluck(HZ[ch[2]], 0.26), 0.36)
    put(music, t + beat * 1.0, soft_hat(), 0.32)
    put(music, t + beat * 1.5, pluck(HZ[ch[3]], 0.26), 0.38)
    put(music, t + beat * 2.0, pulse_bass(HZ[bn], 0.32), 0.34)
    put(music, t + beat * 2.5, vibe(HZ[ch[2]], 0.45), 0.30)
    t += beat * 3.0; bar += 1

# Bölüm 3: 1/4 Eleştiri (14.18..18.80s) — Keskinleşen gergin pluck + belirgin bas
t = 14.18; k = 0
crit_mel = ['F#4', 'G#4', 'A4', 'C#5', 'B4', 'A4', 'G#4', 'F#4']
put(music, 14.18, warm_pad([HZ['F#3'], HZ['B3'], HZ['C#4']], 4.6), 0.30)
while t < 18.70:
    put(music, t, pluck(HZ[crit_mel[k % len(crit_mel)]], 0.24), 0.48)
    if k % 2 == 0:
        put(music, t, pulse_bass(HZ['F#2' if k % 4 == 0 else 'B2'], 0.34), 0.46)
    else:
        put(music, t, soft_hat(), 0.34)
    t += beat * 0.5; k += 1

# Bölüm 4: 2/4 Küçümseme — DORUK! (18.80..26.12s)
# 18.80..21.35s ([whispers]): gerilimli alçak pad + seyrek kristal nota (fısıltıyı öne çıkarır!)
put(music, 18.80, warm_pad([HZ['F#3'], HZ['G#3'], HZ['C#4']], 2.7), 0.22)
for st, nt in [(19.05, 'C#5'), (19.95, 'B4'), (20.80, 'G#4')]:
    put(music, st, vibe(HZ[nt], 0.62), 0.26)
# 21.35..26.12s ([sarcastic] & #1 Haberci doruğu!): koyu güçlü bas + keskin ritim!
t = 21.35; k = 0
sarc_mel = ['C#5', 'B4', 'A4', 'G#4', 'F#4', 'A4', 'C#5', 'E5']
put(music, 21.35, warm_pad([HZ['C#3'], HZ['F#3'], HZ['A3']], 4.8), 0.34)
while t < 26.05:
    put(music, t, pluck(HZ[sarc_mel[k % len(sarc_mel)]], 0.24), 0.46)
    if k % 2 == 0:
        put(music, t, pulse_bass(HZ['C#3' if k % 4 == 0 else 'F#2'], 0.36), 0.52)
    else:
        put(music, t, soft_hat(), 0.35)
    t += beat * 0.5; k += 1

# Bölüm 5: 3/4 Savunmacılık (26.12..31.30s) — Hızlı, senkoplu itiş-kakış temposu!
t = 26.12; k = 0
def_mel = ['E4', 'A4', 'B4', 'C#5', 'B4', 'A4', 'E4', 'G#4']
while t < 31.22:
    put(music, t, pluck(HZ[def_mel[k % len(def_mel)]], 0.22), 0.46)
    if k % 3 == 0:
        put(music, t, rhodes(HZ[def_mel[k % len(def_mel)]], 0.48), 0.28)
    if k % 2 == 0:
        put(music, t, pulse_bass(HZ['A2' if k % 4 == 0 else 'E2'], 0.30), 0.44)
    put(music, t + beat * 0.25, soft_hat(), 0.22)
    t += beat * 0.5; k += 1

# Bölüm 6: 4/4 Duvar Örme (31.30..35.67s) — [sighs] sonrası dingin, soğuk, mesafeli pad & ağır notalar
put(music, 31.45, warm_pad([HZ['B2'], HZ['F#3'], HZ['A3']], 4.3), 0.34)
for st, nt in [(32.05, 'F#4'), (32.90, 'E4'), (33.75, 'D4'), (34.60, 'C#4')]:
    put(music, st, rhodes(HZ[nt], 1.15), 0.28)
    put(music, st, pulse_bass(HZ['B2'], 0.42), 0.32)

# Bölüm 7: "Bakın, mesele..." & Soru (35.67..44.45s) — Aydınlık, sıcak, kararlı Rhodes + Vibrafon çözülmesi!
t = 35.67; k = 0
res_mel = ['A4', 'C#5', 'E5', 'C#5', 'B4', 'D5', 'C#5', 'A4', 'F#4', 'A4', 'C#5', 'B4']
res_bas = ['A2', 'D3', 'B2', 'E2']
while t < 44.38:
    if k % 8 == 0:
        bn = res_bas[(k // 8) % len(res_bas)]
        put(music, t, warm_pad([HZ[bn], HZ['A3'], HZ['C#4']], beat * 4.2), 0.26)
    put(music, t, vibe(HZ[res_mel[k % len(res_mel)]], 0.46), 0.40)
    if k % 4 == 0:
        put(music, t, rhodes(HZ[res_mel[k % len(res_mel)]], 0.85), 0.34)
        put(music, t, pulse_bass(HZ[res_bas[(k // 4) % len(res_bas)]], 0.36), 0.36)
    elif k % 2 == 1:
        put(music, t, soft_hat(), 0.24)
    t += beat * 0.5; k += 1

# Bölüm 8: Loop Kapanışı (44.45..DUR) — Heyecanla yükselip 0.00s F# minör nabzına kesintisiz bağlanır!
put(music, 44.45, warm_pad([HZ['C#3'], HZ['G#3'], HZ['B3']], max(0.5, DUR - 44.40)), 0.30)
t = 44.45; k = 0
loop_v = ['C#5', 'B4', 'A4', 'G#4', 'A4', 'B4', 'C#5', 'F#4']
while t < DUR - 0.14:
    put(music, t, vibe(HZ[loop_v[k % len(loop_v)]], 0.38), 0.42)
    if k % 2 == 0:
        put(music, t, pulse_bass(HZ['C#3' if k < 4 else 'F#2'], 0.32), 0.42)
    t += beat * 0.5; k += 1

# Kusursuz ses loop'u: baş ve sonda 40ms yumuşak zarf (tıklama sıfır!)
fade_n = int(0.04 * SR)
music[:fade_n] *= np.linspace(0.55, 1.0, fade_n)
music[-fade_n:] *= np.linspace(1.0, 0.55, fade_n)

# ---------------- Olaya Bağlı SFX'ler (cues.json ile %100 hizalı!)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = band(rng.standard_normal(n), 280, 2600)
    env = np.sin(np.pi * tt / dur) ** 1.4
    sweep = np.sin(2 * np.pi * np.cumsum(190 + 620 * np.sin(np.pi * tt / dur)) / SR) * 0.14
    return (noise * 0.55 + sweep) * env * 0.68

def sfx_clock_tick(dur=2.60):
    n = int(dur * SR); out = np.zeros(n)
    t0 = 0.0; i = 0
    while t0 < dur - 0.10:
        m = int(0.05 * SR); tt = np.arange(m) / SR
        freq = 1480 if i % 2 == 0 else 1180
        tick = (np.sin(2 * np.pi * freq * tt) * 0.45 + band(rng.standard_normal(m), 1800, 5200) * 0.55) * env_ad(m, 0.001, 0.014)
        put(out, t0, tick, 0.46)
        if i % 2 == 0:
            # Hafif EKG osiloskop bipi
            eb = np.sin(2 * np.pi * 880 * tt) * env_ad(m, 0.002, 0.022)
            put(out, t0 + 0.02, eb, 0.18)
        t0 += 0.45; i += 1
    return out

def sfx_lock_90(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (135 * np.exp(-tt * 14) + 52) * tt) * env_ad(n, 0.002, 0.15)
    chime = (np.sin(2 * np.pi * 740 * tt) + 0.6 * np.sin(2 * np.pi * 1108.7 * tt)) * env_ad(n, 0.003, 0.22)
    return (sub * 0.72 + chime * 0.42) * 0.68

def sfx_four_beats(dur=1.85):
    n = int(dur * SR); out = np.zeros(n)
    for i, f in enumerate([440.0, 554.4, 659.3, 740.0]):
        m = int(0.28 * SR); tt = np.arange(m) / SR
        pop = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * env_ad(m, 0.003, 0.11)
        put(out, i * 0.22, pop, 0.54)
    return out

def sfx_target_lock(dur=0.58):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 420 + 520 * np.exp(-tt * 12)
    ping = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.14)
    thud = np.sin(2 * np.pi * (120 * np.exp(-tt * 15) + 48) * tt) * env_ad(n, 0.002, 0.14)
    return (ping * 0.45 + thud * 0.70) * 0.66

def sfx_scoff(dur=0.75):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 620 * np.exp(-tt * 4.5) + 210
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.006, 0.16) * 0.34
    crisp = band(rng.standard_normal(n), 900, 3200) * env_ad(n, 0.004, 0.08) * 0.32
    return (sw + crisp) * 0.62

def sfx_danger_boom(dur=0.75):
    n = int(dur * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (115 * np.exp(-tt * 11) + 40) * tt) * env_ad(n, 0.002, 0.24)
    stamp = band(rng.standard_normal(n), 600, 2800) * env_ad(n, 0.001, 0.05) * 0.55
    warn = (np.sin(2 * np.pi * 277.2 * tt) + 0.6 * np.sin(2 * np.pi * 293.7 * tt)) * env_ad(n, 0.004, 0.20) * 0.28
    return (boom * 0.88 + stamp + warn) * 0.76

def sfx_car_cruise(dur=3.40):
    n = int(dur * SR); tt = np.arange(n) / SR
    wind = band(rng.standard_normal(n), 180, 950) * np.sin(np.pi * tt / dur) ** 0.5
    hum = np.sin(2 * np.pi * 108 * tt) * 0.10 * np.sin(np.pi * tt / dur) ** 0.5
    return (wind * 0.22 + hum) * 0.42

def sfx_blame_zap(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 280 + 680 * (tt / dur) ** 0.6
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.14) * 0.48
    snap = band(rng.standard_normal(n), 1200, 4400) * env_ad(n, 0.001, 0.025) * 0.44
    return (sw + snap) * 0.64

def sfx_brick_wall(dur=2.15):
    # Blok blok ağır taş/tuğla kapanma sesleri (duvar örülme ritmi!)
    n = int(dur * SR); out = np.zeros(n)
    for i in range(9):
        m = int(0.14 * SR); tt = np.arange(m) / SR
        f0 = 96 - i * 4
        thud = np.sin(2 * np.pi * (f0 * np.exp(-tt * 16) + 36) * tt) * env_ad(m, 0.002, 0.065)
        grit = band(rng.standard_normal(m), 420, 1800) * env_ad(m, 0.001, 0.028) * 0.42
        put(out, i * 0.21, (thud * 0.85 + grit) * 0.58, 1.0)
    return out

def sfx_shimmer(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 880 * tt) + 0.5 * np.sin(2 * np.pi * 1108.7 * tt) + 0.35 * np.sin(2 * np.pi * 1318.5 * tt)
    return x * env_ad(n, 0.03, dur * 0.34) * 0.26

def sfx_curious_pop(dur=0.52):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 420 + 380 * (1 - np.exp(-tt * 14))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.15) * 0.42

SFX_MAP = {
    'whoosh': sfx_whoosh, 'clock_tick': sfx_clock_tick, 'lock_90': sfx_lock_90,
    'four_beats': sfx_four_beats, 'target_lock': sfx_target_lock, 'scoff': sfx_scoff,
    'danger_boom': sfx_danger_boom, 'car_cruise': sfx_car_cruise, 'blame_zap': sfx_blame_zap,
    'brick_wall': sfx_brick_wall, 'shimmer': sfx_shimmer, 'curious_pop': sfx_curious_pop,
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

# Vokal efekt anlarında ekstra ducking: [whispers] 18.80..21.35s ve [sighs] 31.25..31.95s!
duck[int(18.80 * SR):min(N, int(21.35 * SR))] *= 0.38
duck[int(31.25 * SR):min(N, int(31.95 * SR))] *= 0.30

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

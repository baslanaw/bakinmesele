# mix.py — Batık Maliyet Yanılgısı (Arkes & Blumer, 1985) için özgün D-minör oda/sinematik-psikoloji müziği, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/batik-maliyet/audio/mix.py stories/batik-maliyet
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(19850124)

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

# ---------------- Özgün Enstrümanlar (D minör, 112 BPM): Pizzicato Yaylı + Vibrafon/Çelesta + Akustik Bas + Ahşap Blok + Sıcak Yaylı Pad
def pizz(freq, dur=0.42):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.48 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 10.0)
         + 0.24 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 18.0))
    pluck = band(rng.standard_normal(n), 900, 3200) * env_ad(n, 0.001, 0.012) * 0.16
    return band(x, 140, 4200) * env_ad(n, 0.003, dur * 0.26) * 0.44 + pluck

def vibes(freq, dur=1.05):
    n = int(dur * SR); t = np.arange(n) / SR
    trem = 1.0 + 0.10 * np.sin(2 * np.pi * 5.2 * t)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.22 * np.sin(2 * np.pi * freq * 3.99 * t) * np.exp(-t * 14.0)) * trem
    return band(x, 180, 5200) * env_ad(n, 0.004, dur * 0.42) * 0.34

def upright_bass(freq, dur=0.68):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.38 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 5.5)
         + 0.14 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 11.0))
    return band(x, 45, 340) * env_ad(n, 0.008, dur * 0.40) * 0.52

def string_pad(freqs, dur=2.8):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        vib = 1.0 + 0.0025 * np.sin(2 * np.pi * 4.8 * t)
        x += np.sin(2 * np.pi * f * vib * t) + 0.28 * np.sin(4 * np.pi * f * t) * 0.4
    x /= max(1, len(freqs))
    env = np.minimum(1, t / 0.42) * np.minimum(1, (dur - t) / 0.58)
    return band(x, 150, 1800) * np.maximum(0, env) * 0.26

def woodblock(hi=True, dur=0.07):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 920 if hi else 680
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t * 45)
    return x * env_ad(n, 0.001, 0.018) * 0.30

def brush_kick(dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 58 + 84 * np.exp(-t * 26)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.078) * 0.48

HZ = {
    'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'Bb2': 116.5, 'C3': 130.8,
    'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1, 'C4': 261.6, 'C#4': 277.2,
    'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.2, 'C5': 523.3, 'C#5': 554.4,
    'D5': 587.3, 'E5': 659.3, 'F5': 698.5, 'G5': 784.0, 'A5': 880.0,
}

music = np.zeros(N)
beat = 60.0 / 112.0  # 112 BPM (0.5357s/beat) — meraklı, sinematik psikoloji akışı

# Bölüm 1: Hook & Salon Sıkıntısı (0.00..9.05s) — D minör pizzicato + hafif vibrafon merak motifi
put(music, 0.0, string_pad([HZ['D3'], HZ['F3'], HZ['A3']], 3.25), 0.30)
hook_notes = ['D4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4', 'A3']
t = 0.0; k = 0
while t < 9.00:
    # 3.22..3.88s [sighs] sırasında ritmi yumuşakça arala!
    in_sigh = (3.18 <= t <= 3.92)
    note = hook_notes[k % len(hook_notes)]
    put(music, t, pizz(HZ[note], 0.38), 0.24 if in_sigh else 0.44)
    if k % 4 == 0 and not in_sigh:
        put(music, t, upright_bass(HZ['D2' if (k // 4) % 2 == 0 else 'A2'], 0.65), 0.42)
        put(music, t, brush_kick(), 0.36)
    elif k % 2 == 1 and not in_sigh:
        put(music, t, woodblock(k % 4 == 1), 0.26)
    if k % 8 == 0 and t > 3.9:
        put(music, t, vibes(HZ['A4' if k % 16 == 0 else 'F4'], 1.15), 0.24)
    t += beat * 0.5; k += 1

# Bölüm 2: 1985 Ofisi & İki Kayak Bileti (9.05..20.00s) — Canlanan araştırma groove'u (Dm -> Bb -> Gm -> A7)
prog2 = [
    ('D2',  ['D4', 'F4', 'A4'],   ['D4', 'F4', 'A4', 'F4']),
    ('Bb2', ['Bb3', 'D4', 'F4'],  ['Bb4', 'F4', 'D4', 'F4']),
    ('G2',  ['G3', 'Bb3', 'D4'],  ['G4', 'Bb4', 'D5', 'Bb4']),
    ('A2',  ['A3', 'C#4', 'E4'],  ['A4', 'G4', 'E4', 'C#5']),
]
bar2 = 0
while t < 19.95:
    bn, ch, arp = prog2[bar2 % len(prog2)]
    put(music, t, upright_bass(HZ[bn], beat * 1.9), 0.44)
    for f in ch:
        put(music, t, vibes(HZ[f], beat * 1.8), 0.20)
    for j, note in enumerate(arp):
        tt = t + j * beat * 0.5
        if tt < 19.95:
            put(music, tt, pizz(HZ[note], 0.34), 0.42 + (0.06 if j == 0 else 0))
            if j % 2 == 0: put(music, tt, brush_kick(), 0.34)
            else: put(music, tt, woodblock(j == 1), 0.28)
    t += beat * 2.0; bar2 += 1

# Bölüm 3: Çiftli Kayak Pisti -> Etkileşim Sorusu -> %54 Doruğu! (20.00..30.92s)
t = max(t, 20.02)
prog3 = [
    ('F2',  ['F4', 'A4', 'C5', 'F5', 'C5', 'A4']),
    ('G2',  ['G4', 'Bb4', 'D5', 'G5', 'D5', 'Bb4']),
    ('Bb2', ['Bb4', 'D5', 'F5', 'D5', 'C5', 'Bb4']),
    ('A2',  ['A4', 'C#5', 'E5', 'A5', 'G5', 'E5']),
]
bar3 = 0
while t < 30.88:
    bn, seq = prog3[bar3 % len(prog3)]
    drive = np.clip((t - 26.20) / 3.8, 0, 1)
    # 24.0..26.2s soru ve [chuckles] anında hafif seyrelt, %54'te coştur!
    in_ask = (24.00 <= t <= 26.20)
    put(music, t, upright_bass(HZ[bn], beat * 1.5), (0.28 if in_ask else 0.44 + 0.16 * drive))
    if not in_ask:
        put(music, t, string_pad([HZ[bn] * 2.0, HZ[seq[1]]], beat * 2.0), 0.22 + 0.14 * drive)
    for j, note in enumerate(seq):
        tt = t + j * (beat * 0.333)
        if tt < 30.88:
            if in_ask and j % 2 == 1:
                continue
            put(music, tt, pizz(HZ[note], 0.30), 0.36 + 0.18 * drive)
            if not in_ask:
                if j % 2 == 0: put(music, tt, brush_kick(), 0.34 + 0.20 * drive)
                else: put(music, tt, woodblock(j == 1), 0.26 + 0.12 * drive)
    t += beat * 2.0; bar3 += 1

# Bölüm 4: "Bakın, mesele..." Fısıltı & Zihin Terazisi (30.95..37.80s) — Havadar yaylı pad + kristal vibrafon
t = 30.98
pad4 = [
    ([HZ['D3'], HZ['F3'], HZ['A3']], 2.00),   # [whispers]
    ([HZ['Bb3'], HZ['D4'], HZ['F4']], 2.10),  # [emphasized]
    ([HZ['G3'], HZ['Bb3'], HZ['D4']], 1.55),  # Batık Maliyet
    ([HZ['A3'], HZ['C#4'], HZ['E4']], 1.20),
]
for idx, (freqs, d_seg) in enumerate(pad4):
    put(music, t, string_pad(freqs, d_seg), 0.22 if idx == 0 else 0.32)
    put(music, t + 0.14, vibes(freqs[-1] * 2.0, 1.15), 0.18 if idx == 0 else 0.28)
    if idx >= 1:
        put(music, t, upright_bass(freqs[0] * 0.5, 0.85), 0.38)
        put(music, t + 0.80, pizz(freqs[1] * 2.0, 0.36), 0.34)
    t += d_seg

# Bölüm 5: Günlük Hayat (İlişki & İş) + Kusursuz Loop Dönüşü (37.80..DUR) — D minör başlangıç nabzına akan kapanış!
t = 37.84
prog5 = [
    ('Bb2', ['Bb4', 'F4', 'D4', 'F4']),
    ('G2',  ['G4', 'D4', 'Bb4', 'D4']),
    ('A2',  ['A4', 'E4', 'C#5', 'E4']),
    ('D2',  ['D4', 'F4', 'A4', 'G4']),
]
bar5 = 0
while t < DUR - 0.12:
    bn, arp = prog5[bar5 % len(prog5)]
    put(music, t, upright_bass(HZ[bn], beat * 1.7), 0.40)
    put(music, t, string_pad([HZ[bn] * 2.0, HZ[arp[0]]], beat * 1.9), 0.26)
    for j, note in enumerate(arp):
        tt = t + j * beat * 0.5
        if tt < DUR - 0.12:
            put(music, tt, pizz(HZ[note], 0.34), 0.40)
            if j % 2 == 0: put(music, tt, brush_kick(), 0.34)
            else: put(music, tt, woodblock(j == 1), 0.24)
    t += beat * 2.0; bar5 += 1

# Loop birleşimi için son 0.03s yumuşak geçiş
fade_n = int(0.03 * SR)
music[-fade_n:] *= np.linspace(1.0, 0.40, fade_n)

# ---------------- OLAYA BAĞLI SES EFEKTLERİ (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.sin(np.pi * tt / dur) ** 1.7
    x = band(rng.standard_normal(n), 300, 2500) * env * 0.50
    sw = np.sin(2 * np.pi * np.cumsum(240 + 580 * np.sin(np.pi * tt / dur)) / SR) * env * 0.12
    return x + sw

def sfx_remote_click(dur=0.32):
    n = int(dur * SR); out = np.zeros(n)
    for dt, f in [(0.0, 1850), (0.14, 1450)]:
        m = int(0.045 * SR); tt = np.arange(m) / SR
        c = (np.sin(2 * np.pi * f * tt) * 0.55 + band(rng.standard_normal(m), 2600, 7500) * 0.45) * env_ad(m, 0.001, 0.009)
        put(out, dt, c * 0.46)
    return out

def sfx_clock_tick(dur=2.30):
    n = int(dur * SR); out = np.zeros(n)
    step = 0.32; k = 0
    while k * step < dur - 0.1:
        m = int(0.05 * SR); tt = np.arange(m) / SR
        freq = 2100 if k % 2 == 0 else 1680
        tk = (np.sin(2 * np.pi * freq * tt) * 0.5 + band(rng.standard_normal(m), 2400, 6500) * 0.5) * env_ad(m, 0.001, 0.010)
        put(out, k * step, tk * 0.34)
        k += 1
    return out

def sfx_paper_flip(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = band(rng.standard_normal(n), 1400, 6800) * np.sin(np.pi * tt / dur) ** 1.4
    return x * 0.34

def sfx_stamp(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    th = np.sin(2 * np.pi * np.cumsum(155 * np.exp(-tt * 14) + 52) / SR) * env_ad(n, 0.002, 0.09)
    cr = band(rng.standard_normal(n), 900, 4200) * env_ad(n, 0.001, 0.03) * 0.45
    return (th * 0.72 + cr) * 0.62

def sfx_ticket_pop(dur=0.42):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 460 + 440 * (1 - np.exp(-tt * 20))
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.11)
    crisp = band(rng.standard_normal(n), 2000, 6800) * env_ad(n, 0.001, 0.035) * 0.30
    return (pop * 0.56 + crisp) * 0.56

def sfx_ski_wind(dur=2.20):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.4) * np.minimum(1, (dur - tt) / 0.5)
    x = band(rng.standard_normal(n), 420, 1800) * env * 0.24
    return x

def sfx_curious_pop(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 420 + 360 * (1 - np.exp(-tt * 15))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.14) * 0.42

def sfx_snow_steps(dur=2.10):
    n = int(dur * SR); out = np.zeros(n)
    step = 0.28; k = 0
    while k * step < dur - 0.12:
        m = int(0.09 * SR); tt = np.arange(m) / SR
        crunch = band(rng.standard_normal(m), 1100, 4800) * env_ad(m, 0.004, 0.028)
        put(out, k * step, crunch * 0.30)
        k += 1
    return out

def sfx_counter_boom(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(102 * np.exp(-tt * 6.5) + 40) / SR) * env_ad(n, 0.003, 0.28)
    ding = (np.sin(2 * np.pi * 880 * tt) + 0.4 * np.sin(2 * np.pi * 1318.5 * tt)) * env_ad(n, 0.002, 0.24) * 0.36
    return (boom * 0.72 + ding) * 0.72

def sfx_scale_creak(dur=1.25):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 240 + 40 * np.sin(2 * np.pi * 2.2 * tt) - 55 * (tt / dur)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 16 * tt))
    return band(x, 160, 1400) * np.sin(np.pi * tt / dur) * 0.28

def sfx_coin_drop(dur=0.65):
    n = int(dur * SR); out = np.zeros(n)
    for dt, f in [(0.0, 2650), (0.09, 3120), (0.17, 2890)]:
        m = int(0.28 * SR); tt = np.arange(m) / SR
        c = (np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(2 * np.pi * f * 1.41 * tt)) * env_ad(m, 0.001, 0.085)
        put(out, dt, c * 0.34)
    return out

def sfx_shimmer(dur=1.05):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 880 * tt) + 0.45 * np.sin(2 * np.pi * 1174.7 * tt) + 0.30 * np.sin(2 * np.pi * 1760 * tt)
    return x * env_ad(n, 0.04, dur * 0.36) * 0.24

def sfx_heart_crack(dur=0.58):
    n = int(dur * SR); tt = np.arange(n) / SR
    snap = band(rng.standard_normal(n), 1800, 7200) * env_ad(n, 0.001, 0.025) * 0.52
    low = np.sin(2 * np.pi * np.cumsum(210 * np.exp(-tt * 7) + 78) / SR) * env_ad(n, 0.002, 0.16) * 0.55
    return (snap + low) * 0.60

def sfx_paper_stack(dur=0.55):
    n = int(dur * SR); out = np.zeros(n)
    for dt in [0.0, 0.14, 0.27]:
        m = int(0.10 * SR); tt = np.arange(m) / SR
        th = np.sin(2 * np.pi * 140 * tt) * env_ad(m, 0.002, 0.025)
        sh = band(rng.standard_normal(m), 900, 3800) * env_ad(m, 0.001, 0.022)
        put(out, dt, (th * 0.55 + sh * 0.45) * 0.42)
    return out

def sfx_ember_whoosh(dur=0.72):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.sin(np.pi * tt / dur) ** 1.4
    wo = band(rng.standard_normal(n), 220, 1600) * env * 0.44
    cr = band(rng.standard_normal(n), 2600, 8200) * (rng.random(n) > 0.82) * env * 0.28
    return wo + cr

SFX_MAP = {
    'whoosh': sfx_whoosh, 'remote_click': sfx_remote_click, 'clock_tick': sfx_clock_tick,
    'paper_flip': sfx_paper_flip, 'stamp': sfx_stamp, 'ticket_pop': sfx_ticket_pop,
    'ski_wind': sfx_ski_wind, 'curious_pop': sfx_curious_pop, 'snow_steps': sfx_snow_steps,
    'counter_boom': sfx_counter_boom, 'scale_creak': sfx_scale_creak, 'coin_drop': sfx_coin_drop,
    'shimmer': sfx_shimmer, 'heart_crack': sfx_heart_crack, 'paper_stack': sfx_paper_stack,
    'ember_whoosh': sfx_ember_whoosh,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.78)

# ---------------- Anlatım + Otomatik Ducking + Vokal Efekt Koruması + Loudnorm (-14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.56 * active

# Vokal efekt anlarında ekstra ducking: [sighs], [chuckles], [whispers] tertemiz duyulsun!
for a, b, factor in [
    (3.15,  3.95,  0.28),  # [sighs]
    (25.42, 26.25, 0.30),  # [chuckles]
    (30.92, 32.82, 0.36),  # [whispers]
]:
    duck[int(a * SR):min(N, int(b * SR))] *= factor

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

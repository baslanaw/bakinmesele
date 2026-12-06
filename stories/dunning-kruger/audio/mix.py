# mix.py — Dunning-Kruger Etkisi için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/dunning-kruger/audio/mix.py stories/dunning-kruger
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(1999)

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

# ---------------- Özgün Enstrüman Sentezi (Aydınlık, Zeki & İronik Psikoloji-Polisiye: Pizzicato, Elektrik Piyano, Vibraphone, Hafif Fırça Davul)
def pizz(freq, dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.42 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14)
         + 0.18 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 24))
    return x * env_ad(n, 0.002, dur * 0.28) * 0.44

def rhodes(freq, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    trem = 1.0 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.26 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 3.2)
         + 0.12 * np.sin(2 * np.pi * freq * 7 * t) * np.exp(-t * 28)) * trem
    env = np.minimum(1, t / 0.015) * np.minimum(1, (dur - t) / 0.25) * np.exp(-t * 0.8)
    return x * np.maximum(0, env) * 0.30

def vibe(freq, dur=0.75):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.18 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 18)
    return x * env_ad(n, 0.004, dur * 0.42) * 0.34

def warm_bass(freq, dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    return band(x, 45, 280) * env_ad(n, 0.008, dur * 0.48) * 0.56

def rim_click():
    n = int(0.06 * SR)
    return band(rng.standard_normal(n), 1400, 4800) * env_ad(n, 0.001, 0.014) * 0.26

def soft_kick():
    n = int(0.18 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (55 + 68 * np.exp(-t * 34)) * t) * env_ad(n, 0.002, 0.075) * 0.50

HZ = {
    'E2': 82.4, 'F#2': 92.5, 'G2': 98.0, 'A2': 110.0, 'B2': 123.5,
    'D3': 146.8, 'E3': 164.8, 'F#3': 185.0, 'G3': 196.0, 'A3': 220.0, 'B3': 246.9,
    'C#4': 277.2, 'D4': 293.7, 'E4': 329.6, 'F#4': 369.99, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9,
}

def chord(buf, t, notes, dur=1.8, g=0.40):
    for nt in notes:
        put(buf, t, rhodes(HZ[nt], dur), g / len(notes))

music = np.zeros(N)
beat = 60.0 / 118.0  # 118 bpm — zeki, canlı, merak uyandıran tempo

# Bölüm 1: Hook (0.00..4.86s) — meraklı pizzicato + vibraphone (Loop'a da bağlanan ana motif!)
hook_notes = ['D4', 'F#4', 'A4', 'B4', 'A4', 'F#4', 'E4', 'F#4']
t = 0.0; k = 0
while t < 4.84:
    put(music, t, pizz(HZ[hook_notes[k % len(hook_notes)]], 0.34), 0.44)
    if k % 2 == 0: put(music, t, warm_bass(HZ['D3' if (k // 4) % 2 == 0 else 'A2'], 0.45), 0.46)
    if k % 4 == 0: chord(music, t, ['D3', 'F#3', 'A3', 'C#4'], beat * 2.2, 0.36)
    t += beat * 0.5; k += 1

# Bölüm 2: 1995 Banka & Limon Suyu (4.86..23.60s) — muzip dedektif pizzicato + hafif ritim
prog2 = [
    (['B3', 'D4', 'F#4'], 'B2'),
    (['G3', 'B3', 'D4'],  'G2'),
    (['E3', 'G3', 'B3'],  'E2'),
    (['F#3', 'A3', 'C#4'], 'F#2'),
]
bar = 0
while t < 23.58:
    ch, bs = prog2[bar % len(prog2)]
    chord(music, t, ch, beat * 3.6, 0.36)
    for b in range(4):
        bt = t + b * beat
        if bt >= 23.58: break
        put(music, bt, warm_bass(HZ[bs], beat * 0.8), 0.48)
        if b in (0, 2): put(music, bt, soft_kick(), 0.34)
        if b in (1, 3): put(music, bt, rim_click(), 0.38)
        put(music, bt + beat * 0.5, pizz(HZ[ch[b % len(ch)]], 0.30), 0.38)
    t += beat * 4; bar += 1

# Bölüm 3: Polis Şoku & "Ama limon suyu sürmüştüm!" (23.60..29.68s) — yükselen gerilim
while t < 29.65:
    is_shock = t >= 26.85
    ch = ['G3', 'B3', 'D4', 'F#4'] if is_shock else ['E3', 'G3', 'B3']
    chord(music, t, ch, beat * 2.1, 0.48 if is_shock else 0.40)
    for b in range(2):
        bt = t + b * beat
        if bt >= 29.65: break
        put(music, bt, warm_bass(HZ['G2' if is_shock else 'E2'], beat * 0.85), 0.52)
        put(music, bt, soft_kick(), 0.42)
        put(music, bt + beat * 0.5, vibe(HZ[ch[(b + 1) % len(ch)]], 0.55), 0.36)
    t += beat * 2

# Bölüm 4: 1999 Cornell & %12 vs %62 Bilimsel Açılım (29.68..51.08s) — parlak, aydınlık, akıcı akademik groove
prog4 = [
    (['D3', 'F#3', 'A3'], 'D3'),
    (['A3', 'C#4', 'E4'], 'A2'),
    (['B3', 'D4', 'F#4'], 'B2'),
    (['G3', 'B3', 'D4'],  'G2'),
]
bar = 0
while t < 51.05:
    ch, bs = prog4[bar % len(prog4)]
    chord(music, t, ch, beat * 3.8, 0.44)
    for b in range(4):
        bt = t + b * beat
        if bt >= 51.05: break
        put(music, bt, warm_bass(HZ[bs], beat * 0.85), 0.46)
        put(music, bt, vibe(HZ[ch[b % len(ch)]], 0.65), 0.32)
        if b in (0, 2): put(music, bt, soft_kick(), 0.32)
        if b in (1, 3): put(music, bt, rim_click(), 0.28)
    t += beat * 4; bar += 1

# Bölüm 5: Loop Kapanışı (51.08..DUR) — Hook'taki D Majör pizzicato motifine kesintisiz bağlanır!
k = 0
while t < DUR:
    put(music, t, pizz(HZ[hook_notes[k % len(hook_notes)]], 0.32), 0.42)
    if k % 2 == 0: put(music, t, warm_bass(HZ['D3'], 0.40), 0.44)
    t += beat * 0.5; k += 1

# ---------------- Olaya Bağlı Ses Efektleri (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.42):
    n = int(dur * SR); tt = np.arange(n) / SR
    return band(rng.standard_normal(n), 280, 2600) * np.sin(np.pi * tt / dur) ** 1.6 * 0.42

def sfx_megaphone(dur=1.45):
    # Rahatsız etmeyen, sıcak ve çizgi-film tarzı mırıldanan/bağıran konuşma efekti (formant + hafif kalabalık yankısı)
    n = int(dur * SR); tt = np.arange(n) / SR
    out = np.zeros(n)
    sylls = [(0.05, 0.22, 235, 290), (0.32, 0.24, 260, 320), (0.62, 0.34, 295, 240)]
    for t0, sd, f0, f1 in sylls:
        m = int(sd * SR); st = np.arange(m) / SR
        f = f0 + (f1 - f0) * (st / sd)
        ph = 2 * np.pi * np.cumsum(f) / SR
        raw = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.30 * np.sin(3 * ph) + 0.15 * np.sin(4 * ph)
        vow = band(raw, 340, 1450) * np.sin(np.pi * st / sd) ** 0.7
        put(out, t0, vow, 0.34)
    return out * 0.75

def sfx_bank_bell(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1568 * tt) + 0.4 * np.sin(2 * np.pi * 3136 * tt)) * env_ad(n, 0.002, 0.22) * 0.40

def sfx_cam_whir(dur=0.90):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * (180 + 40 * tt) * tt) * 0.25 + band(rng.standard_normal(n), 800, 3200) * 0.15
    return x * np.sin(np.pi * tt / dur) * 0.42

def sfx_pop_card(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 320 + 520 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.09) * 0.52

def sfx_shutter(dur=0.55):
    n = int(dur * SR); out = np.zeros(n)
    c1 = band(rng.standard_normal(int(0.05 * SR)), 1600, 6800) * env_ad(int(0.05 * SR), 0.001, 0.015)
    whine = np.sin(2 * np.pi * (620 + 900 * (np.arange(int(0.32 * SR)) / SR)) * (np.arange(int(0.32 * SR)) / SR)) * env_ad(int(0.32 * SR), 0.02, 0.14)
    put(out, 0.0, c1, 0.72); put(out, 0.09, whine, 0.25)
    return out

def sfx_tv_on(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    click = band(rng.standard_normal(int(0.04 * SR)), 1000, 5200) * env_ad(int(0.04 * SR), 0.001, 0.012)
    hum = np.sin(2 * np.pi * 240 * tt) * env_ad(n, 0.02, 0.22) * 0.22
    out = hum.copy(); put(out, 0.0, click, 0.65)
    return out

def sfx_shock_hit(dur=0.70):
    n = int(dur * SR); tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (92 * np.exp(-tt * 16) + 40) * tt) * env_ad(n, 0.002, 0.22)
    ping = np.sin(2 * np.pi * 1046.5 * tt) * env_ad(n, 0.002, 0.12)
    return (thud * 0.75 + ping * 0.30) * 0.72

def sfx_papers(dur=1.40):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(4):
        seg = band(rng.standard_normal(int(0.14 * SR)), 1600, 5800) * env_ad(int(0.14 * SR), 0.01, 0.045)
        put(out, i * 0.28, seg, 0.32)
    return out

def sfx_bar_up(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 330 + 220 * (tt / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.01, 0.24) * 0.42

def sfx_bar_big(dur=0.75):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 330 + 660 * (tt / dur)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * 2 * np.cumsum(f) / SR)) * env_ad(n, 0.01, 0.32) * 0.48

def sfx_curve_draw(dur=1.25):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 420 + 260 * np.sin(np.pi * tt / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur) * 0.26

SFX_MAP = {
    'whoosh': sfx_whoosh, 'megaphone': sfx_megaphone, 'bank_bell': sfx_bank_bell,
    'cam_whir': sfx_cam_whir, 'pop_card': sfx_pop_card, 'shutter': sfx_shutter,
    'tv_on': sfx_tv_on, 'shock_hit': sfx_shock_hit, 'papers': sfx_papers,
    'bar_up': sfx_bar_up, 'bar_big': sfx_bar_big, 'curve_draw': sfx_curve_draw,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.80)

# ---------------- Anlatım + Ducking + Miks (anlatım > efekt > müzik, -14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.54 * active

# [chuckles] (11.28..11.86s) ve [gasps] (26.96..27.70s) anlarında hafif ekstra ducking!
duck[int(11.20 * SR):int(11.95 * SR)] *= 0.45
duck[int(26.85 * SR):int(27.75 * SR)] *= 0.35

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

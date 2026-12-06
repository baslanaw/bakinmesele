# mix.py — 1973 Tuvalet Kâğıdı Paniği & Kendini Gerçekleştiren Kehanet için özgün 70'ler müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/tuvalet-kagidi-panigi/audio/mix.py stories/tuvalet-kagidi-panigi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(19731219)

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

# ---------------- Özgün Enstrümanlar: 1973 Retro Talk-Show Funk (Marimba/Clavinet + Wurlitzer + Walking Bass + Brush Groove)
def marimba(freq, dur=0.30):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 28)
    return band(x, 160, 4200) * env_ad(n, 0.002, dur * 0.24) * 0.44

def clav(freq, dur=0.26):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.52 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 14)
         + 0.30 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 20)
         + 0.16 * np.sin(8 * np.pi * freq * t) * np.exp(-t * 26))
    return band(x, 220, 3600) * env_ad(n, 0.002, dur * 0.28) * 0.34

def wurli(freq, dur=1.25):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1.0 + 0.06 * np.sin(2 * np.pi * 5.1 * t)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.22 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 5.0)
         + 0.10 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 10.0)) * vib
    return band(x, 120, 2900) * env_ad(n, 0.006, dur * 0.52) * 0.32

def funk_bass(freq, dur=0.38):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.40 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 9)
    return band(x, 48, 420) * env_ad(n, 0.003, dur * 0.36) * 0.52

def pad_warm(freq, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.24 * np.sin(2 * np.pi * freq * 1.5 * t) + 0.14 * np.sin(2 * np.pi * freq * 2.0 * t)
    env = np.minimum(1, t / 0.24) * np.minimum(1, (dur - t) / 0.42)
    return band(x, 95, 1300) * np.maximum(0, env) * 0.18

def hihat(dur=0.05):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 4500, 10500) * env_ad(n, 0.001, 0.011) * 0.22

def brush_snare(dur=0.10):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 950, 4200) * env_ad(n, 0.002, 0.026) * 0.28

def tight_kick(dur=0.20):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 98 * np.exp(-t * 26) + 48
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.08) * 0.46

# D minör / F majör 1973 talk-show & psikoloji armonisi
HZ = {
    'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'Bb2': 116.5, 'C3': 130.8,
    'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1, 'C4': 261.6,
    'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.2, 'C5': 523.3, 'D5': 587.3,
}

music = np.zeros(N)
beat = 60.0 / 120.0  # 120 bpm — canlı 1973 stüdyo ve market temposu (0.50s/beat)

# Bölüm 1: Hook (0.00..4.82s) — Enerjik, merak uyandıran marimba + funk bas açılışı (Loop başlangıcı!)
hook_mel = ['D4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4', 'A4']
t = 0.0; k = 0
put(music, 0.0, pad_warm(HZ['D2'], 4.9), 0.26)
while t < 4.80:
    put(music, t, marimba(HZ[hook_mel[k % len(hook_mel)]], 0.30), 0.48)
    if k % 2 == 0:
        put(music, t, funk_bass(HZ['D2' if k % 4 == 0 else 'A2'], 0.36), 0.46)
        put(music, t, tight_kick(), 0.36)
    else:
        put(music, t, hihat(), 0.32)
    t += beat * 0.5; k += 1

# Bölüm 2: 1973 TV Stüdyosu & Fabrika (4.82..16.05s) — Neşeli 70'ler talk-show swing/clavinet groove
mel2 = ['F4', 'A4', 'G4', 'F4', 'D4', 'E4', 'F4', 'C5']
bass2 = ['F2', 'C3', 'G2', 'Bb2']
bar = 0
while t < 16.05:
    b_nt = bass2[bar % len(bass2)]
    put(music, t, pad_warm(HZ[b_nt], beat * 4.0), 0.20)
    for b in range(4):
        bt = t + b * beat
        if bt >= 16.05: break
        if b in (0, 2): put(music, bt, tight_kick(), 0.38)
        if b in (1, 3): put(music, bt, brush_snare(), 0.34)
        put(music, bt, funk_bass(HZ[b_nt], 0.36), 0.44)
        put(music, bt, clav(HZ[mel2[(bar * 4 + b) % len(mel2)]], 0.28), 0.36)
        put(music, bt + beat * 0.5, hihat(), 0.28)
        if b in (1, 3): put(music, bt + beat * 0.5, marimba(HZ['A4'], 0.20), 0.22)
    t += beat * 4; bar += 1

# Bölüm 3: Oturma Odası Şoku & Doruk Market Paniği (16.05..25.60s) — Hızlanan 16'lık panik nabzı!
mel3 = ['D4', 'E4', 'F4', 'A4', 'Bb4', 'A4', 'G4', 'F4']
k = 0
while t < 25.60:
    panic_boost = 1.0 if t > 18.0 else 0.72
    put(music, t, clav(HZ[mel3[k % len(mel3)]], 0.24), 0.46 * panic_boost)
    if k % 2 == 0:
        put(music, t, tight_kick(), 0.50 * panic_boost)
        put(music, t, funk_bass(HZ['D2' if k % 4 == 0 else 'C3'], 0.30), 0.50 * panic_boost)
    else:
        put(music, t, brush_snare(), 0.36 * panic_boost)
        put(music, t, marimba(HZ['D5' if k % 4 == 1 else 'A4'], 0.18), 0.26 * panic_boost)
    t += beat * 0.5; k += 1

# Bölüm 4: Psikoloji Stüdyosu — "Bakın, mesele..." (25.60..35.80s) — Sıcak, berrak analitik Wurlitzer akorları
chords4 = [('D2', 'F3', 'A3', 'C4'), ('Bb2', 'D3', 'F3', 'A3'), ('G2', 'Bb3', 'D4', 'F4'), ('A2', 'C4', 'E4', 'G4')]
bar = 0
while t < 35.80:
    root, n1, n2, n3 = chords4[bar % len(chords4)]
    put(music, t, pad_warm(HZ[root], beat * 4.1), 0.26)
    put(music, t, wurli(HZ[n1], 1.5), 0.32)
    put(music, t + beat * 0.75, wurli(HZ[n2], 1.2), 0.28)
    put(music, t + beat * 1.5,  wurli(HZ[n3], 1.1), 0.26)
    put(music, t + beat * 2.0,  funk_bass(HZ[root], 0.44), 0.36)
    put(music, t + beat * 3.0,  marimba(HZ[n2], 0.32), 0.26)
    t += beat * 4; bar += 1

# Bölüm 5: Aydınlık Kafe İlişki Aynası & Soru (35.80..47.50s) — Duygusal, yumuşak Wurlitzer + derinleşen nabız
mel5 = ['A4', 'G4', 'F4', 'E4', 'D4', 'F4', 'G4', 'A4']
bar = 0
while t < 47.50:
    root = ['Bb2', 'C3', 'D2', 'A2'][bar % 4]
    put(music, t, pad_warm(HZ[root], beat * 4.1), 0.26)
    for b in range(4):
        bt = t + b * beat
        if bt >= 47.50: break
        if b in (0, 2): put(music, bt, tight_kick(), 0.28)
        put(music, bt, wurli(HZ[mel5[(bar * 4 + b) % len(mel5)]], 0.95), 0.28)
    t += beat * 4; bar += 1

# Bölüm 6: Kusursuz Loop Kapanışı (47.50..DUR) — Açılış D-minör marimba motifine doğrudan akar!
k = 0
while t < DUR:
    put(music, t, marimba(HZ[hook_mel[k % len(hook_mel)]], 0.30), 0.44)
    if k % 2 == 0: put(music, t, funk_bass(HZ['D2'], 0.34), 0.42)
    t += beat * 0.5; k += 1

# ---------------- Olaya Bağlı Ses Efektleri (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.46):
    n = int(dur * SR); tt = np.arange(n) / SR
    return band(rng.standard_normal(n), 300, 2900) * np.sin(np.pi * tt / dur) ** 1.6 * 0.44

def sfx_hit(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (115 * np.exp(-tt * 18) + 44) * tt) * env_ad(n, 0.002, 0.14)
    snap = band(rng.standard_normal(n), 700, 3400) * env_ad(n, 0.001, 0.022) * 0.42
    return (sub * 0.8 + snap) * 0.68

def sfx_pop_card(dur=0.38):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 380 + 540 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.08) * 0.44

def sfx_tv_laugh(dur=1.20):
    # Hafif 1973 stüdyo kahkaha/alkış dokusu (anlatımı asla bastırmaz)
    n = int(dur * SR); tt = np.arange(n) / SR
    mod = 0.55 + 0.45 * np.sin(2 * np.pi * 6.5 * tt)
    noise = band(rng.standard_normal(n), 600, 2400) * mod
    env = np.sin(np.pi * tt / dur) ** 0.9
    return noise * env * 0.24

def sfx_factory(dur=3.40):
    # Tıkır tıkır ritmik üretim bandı (8 tık/saniye yumuşak mekanik ritim)
    n = int(dur * SR); out = np.zeros(n)
    step = 0.22; t0 = 0.0
    while t0 < dur - 0.12:
        m = int(0.06 * SR); tt = np.arange(m) / SR
        ck = (np.sin(2 * np.pi * 780 * tt) * 0.35 + band(rng.standard_normal(m), 1200, 3800) * 0.65) * env_ad(m, 0.001, 0.015)
        put(out, t0, ck, 0.26)
        t0 += step
    return out * np.sin(np.pi * np.arange(n) / n) ** 0.4

def sfx_shock(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 280 + 420 * np.exp(-tt * 6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * 1.48 * np.cumsum(f) / SR)
    return band(x, 220, 2800) * env_ad(n, 0.005, 0.22) * 0.44

def sfx_panic_run(dur=4.10):
    # Koşuşturma adımları + sepete düşen yumuşak rulo pıtırtıları
    n = int(dur * SR); out = np.zeros(n)
    t0 = 0.0; i = 0
    while t0 < dur - 0.10:
        m = int(0.08 * SR); tt = np.arange(m) / SR
        thud = np.sin(2 * np.pi * (140 + (i % 3) * 28) * np.exp(-tt * 20) * tt) * env_ad(m, 0.002, 0.025)
        pop  = np.sin(2 * np.pi * (460 + (i % 5) * 65) * tt) * env_ad(m, 0.001, 0.020) * 0.35
        put(out, t0, thud * 0.45 + pop * 0.40, 0.38)
        t0 += 0.13 + (i % 3) * 0.03; i += 1
    return out

def sfx_stamp_hit(dur=0.72):
    n = int(dur * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (95 * np.exp(-tt * 14) + 38) * tt) * env_ad(n, 0.002, 0.22)
    slap = band(rng.standard_normal(n), 450, 2800) * env_ad(n, 0.001, 0.032) * 0.65
    return (boom * 0.90 + slap) * 0.85

def sfx_shimmer(dur=0.90):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 880 * tt) + 0.5 * np.sin(2 * np.pi * 1174.7 * tt) + 0.35 * np.sin(2 * np.pi * 1760 * tt)
    return x * env_ad(n, 0.04, dur * 0.36) * 0.24

def sfx_footsteps(dur=1.65):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(5):
        m = int(0.09 * SR); tt = np.arange(m) / SR
        st = (np.sin(2 * np.pi * 120 * np.exp(-tt * 22) * tt) + 0.45 * band(rng.standard_normal(m), 350, 1800)) * env_ad(m, 0.002, 0.030)
        put(out, i * 0.31, st, 0.44 * (1 - i * 0.12))
    return out

SFX_MAP = {
    'whoosh': sfx_whoosh, 'hit': sfx_hit, 'pop_card': sfx_pop_card,
    'tv_laugh': sfx_tv_laugh, 'factory': sfx_factory, 'shock': sfx_shock,
    'panic_run': sfx_panic_run, 'stamp_hit': sfx_stamp_hit, 'shimmer': sfx_shimmer,
    'footsteps': sfx_footsteps,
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

# Vokal efekt anlarında ekstra ducking: [light chuckle] 8.80..9.75s ve [sighs] 35.80..36.60s!
duck[int(8.80 * SR):int(9.75 * SR)] *= 0.42
duck[int(35.80 * SR):int(36.60 * SR)] *= 0.34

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

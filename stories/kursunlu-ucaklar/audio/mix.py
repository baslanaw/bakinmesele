# mix.py — 1943 Kurşunlu Uçaklar & Abraham Wald için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/kursunlu-ucaklar/audio/mix.py stories/kursunlu-ucaklar
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(1943)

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

# ---------------- Özgün Enstrüman Sentezi (1943 Sinematik-Askerî: Çello/Korno, Piyano, Marimba, Askerî Trampet)
def warm_horn(freq, dur=2.2):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.48 * np.sin(2 * np.pi * freq * 2 * t)
         + 0.24 * np.sin(2 * np.pi * freq * 3 * t)
         + 0.10 * np.sin(2 * np.pi * freq * 4 * t))
    env = np.minimum(1, t / 0.22) * np.minimum(1, (dur - t) / 0.35)
    return band(x, 80, 1200) * np.maximum(0, env) * 0.28

def tense_piano(freq, dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.36 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 3.8)
         + 0.16 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 7.5))
    return x * env_ad(n, 0.005, dur * 0.42) * 0.38

def marimba(freq, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 22)
    return x * env_ad(n, 0.003, dur * 0.32) * 0.42

def sub_pulse(freq, dur=0.42):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * env_ad(n, 0.01, dur * 0.45) * 0.65

def military_snare(dur=0.14):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 900, 6200) * env_ad(n, 0.002, dur * 0.28) * 0.28

def low_tom():
    n = int(0.28 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (64 + 52 * np.exp(-t * 26)) * t) * env_ad(n, 0.003, 0.13) * 0.58

HZ = {
    'C2': 65.4, 'D2': 73.4, 'Eb2': 77.8, 'F2': 87.3, 'G2': 98.0, 'Ab2': 103.8, 'Bb2': 116.5,
    'C3': 130.8, 'D3': 146.8, 'Eb3': 155.6, 'F3': 174.6, 'G3': 196.0, 'Ab3': 207.7, 'Bb3': 233.1,
    'C4': 261.6, 'D4': 293.7, 'Eb4': 311.1, 'F4': 349.2, 'G4': 392.0, 'Ab4': 415.3, 'Bb4': 466.2, 'C5': 523.3,
}

def pad_chord(buf, t, notes, dur=2.2, g=0.45):
    for nt in notes:
        put(buf, t, warm_horn(HZ[nt], dur), g / len(notes))

music = np.zeros(N)
beat = 60.0 / 112.0  # 112 bpm — tempolu gerilim ve anlatım ritmi

# Bölüm 1: Hook (0..5.77s) — meraklı marimba + tok bas nabzı (Loop'a da bağlanan ana motif!)
hook_arp = ['C4', 'Eb4', 'G4', 'F4', 'Eb4', 'D4', 'C4', 'Bb3']
t = 0.0; k = 0
while t < 5.75:
    put(music, t, marimba(HZ[hook_arp[k % len(hook_arp)]], 0.42), 0.42)
    if k % 2 == 0: put(music, t, sub_pulse(HZ['C2' if (k // 4) % 2 == 0 else 'G2'], 0.45), 0.50)
    if k % 4 == 0: pad_chord(music, t, ['C3', 'G3', 'Eb4'], beat * 2.2, 0.36)
    t += beat * 0.5; k += 1

# Bölüm 2: 1943 Brifing & Komutanlar (5.77..21.41s) — askerî trampet + gerilimli bas yürüyüşü
prog2 = [
    (['C3', 'Eb3', 'G3'], 'C2'),
    (['Ab2', 'Eb3', 'Ab3'], 'Ab2'),
    (['F3', 'Ab3', 'C4'], 'F2'),
    (['G3', 'Bb3', 'D4'], 'G2'),
]
bar = 0
while t < 21.40:
    ch, bs = prog2[bar % len(prog2)]
    pad_chord(music, t, ch, beat * 3.8, 0.44 if t < 15.5 else 0.54)
    for b in range(4):
        bt = t + b * beat
        if bt >= 21.40: break
        put(music, bt, sub_pulse(HZ[bs], beat * 0.85), 0.52)
        if b in (0, 2): put(music, bt, low_tom(), 0.36)
        if b in (1, 3): put(music, bt, military_snare(0.12), 0.34 if t < 15.5 else 0.44)
        put(music, bt + beat * 0.5, tense_piano(HZ[ch[b % len(ch)]], 0.55), 0.28)
    t += beat * 4; bar += 1

# Bölüm 3: Abraham Wald "Tam tersi!" (21.41..26.71s) — dramatik yükseliş ve kırılma!
while t < 26.70:
    is_hit = t >= 25.25
    ch = ['Eb3', 'G3', 'Bb3', 'D4'] if is_hit else ['F3', 'Ab3', 'C4']
    pad_chord(music, t, ch, beat * 2.2, 0.62 if is_hit else 0.48)
    for b in range(2):
        bt = t + b * beat
        if bt >= 26.70: break
        put(music, bt, sub_pulse(HZ['Eb2' if is_hit else 'F2'], beat * 0.9), 0.58)
        put(music, bt, low_tom(), 0.48)
        put(music, bt + beat * 0.5, tense_piano(HZ[ch[(b + 1) % len(ch)]], 0.7), 0.42)
    t += beat * 2

# Bölüm 4: Gece Gökyüzü & Fısıltı (26.71..38.95s) — derin atmosfer, fısıltıda boşluk, "ölümcül nokta"da tok vurgu
while t < 38.94:
    in_whisp = 32.3 <= t <= 35.75
    ch = ['C3', 'G3', 'D4'] if t < 35.75 else ['G3', 'Bb3', 'D4', 'F4']
    if not in_whisp:
        pad_chord(music, t, ch, beat * 3.8, 0.46)
        for b in range(4):
            bt = t + b * beat
            if bt >= 38.94 or (32.3 <= bt <= 35.75): continue
            put(music, bt, sub_pulse(HZ['C2' if b % 2 == 0 else 'G2'], beat * 0.9), 0.46)
            if t > 35.75 and b % 2 == 0: put(music, bt, low_tom(), 0.44)
    else:
        # Fısıltı altında çok hafif tek bas nefesi
        put(music, t, warm_horn(HZ['C3'], beat * 3.2), 0.14)
    t += beat * 4

# Bölüm 5: Hayatta Kalma Yanılgısı (38.95..50.73s) — modern piyano + gölgede melankolik çözülme
prog5 = [
    (['Eb3', 'G3', 'Bb3'], 'Eb2'),
    (['C3', 'Eb3', 'G3'], 'C2'),
    (['Ab2', 'C3', 'Eb3'], 'Ab2'),
    (['G3', 'Bb3', 'D4'], 'G2'),
]
bar = 0
while t < 50.70:
    ch, bs = prog5[bar % len(prog5)]
    in_dark = t >= 45.6
    pad_chord(music, t, ch, beat * 3.8, 0.40 if in_dark else 0.50)
    for b in range(4):
        bt = t + b * beat
        if bt >= 50.70: break
        put(music, bt, sub_pulse(HZ[bs], beat * 0.9), 0.44)
        put(music, bt, tense_piano(HZ[ch[b % len(ch)]], 0.85), 0.34)
        if not in_dark and b in (1, 3): put(music, bt, military_snare(0.10), 0.22)
    t += beat * 4; bar += 1

# Bölüm 6: Loop Kapanışı (50.73..DUR) — Hook'taki C minör marimba nabzına kusursuz bağlanır!
k = 0
while t < DUR:
    put(music, t, marimba(HZ[hook_arp[k % len(hook_arp)]], 0.40), 0.40)
    if k % 2 == 0: put(music, t, sub_pulse(HZ['C2'], 0.42), 0.48)
    t += beat * 0.5; k += 1

# ---------------- Olaya Bağlı Ses Efektleri (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.34):
    n = int(dur * SR); tt = np.arange(n) / SR
    return band(rng.standard_normal(n), 260, 2500) * np.sin(np.pi * tt / dur) ** 1.6 * 0.46

def sfx_prop_hum(dur=4.5):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 62 * tt) + 0.5 * np.sin(2 * np.pi * 124 * tt)) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tt))
    env = np.minimum(1, tt / 0.4) * np.minimum(1, (dur - tt) / 0.6)
    return band(x, 45, 360) * np.maximum(0, env) * 0.24

def sfx_ping(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1174.6 * tt) + 0.35 * np.sin(2 * np.pi * 2349 * tt)) * env_ad(n, 0.002, 0.20) * 0.44

def sfx_chalk_dots(dur=1.8):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(8):
        put(out, i * 0.20, band(rng.standard_normal(int(0.05 * SR)), 1800, 5800) * env_ad(int(0.05 * SR), 0.002, 0.018), 0.42)
    return out

def sfx_slam(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (82 * np.exp(-tt * 22) + 38) * tt) * env_ad(n, 0.002, 0.14)
    clank = band(rng.standard_normal(n), 600, 3200) * env_ad(n, 0.002, 0.08)
    return (thud * 0.72 + clank * 0.42) * 0.75

def sfx_cross_boom(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (95 * np.exp(-tt * 14) + 36) * tt) * env_ad(n, 0.003, 0.28)
    scrape = band(rng.standard_normal(n), 1400, 5200) * env_ad(n, 0.01, 0.18)
    return (boom * 0.78 + scrape * 0.36) * 0.80

def sfx_plane_fall(dur=2.8):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 340 * np.exp(-tt * 0.55) + 85
    whine = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.26
    wind = band(rng.standard_normal(n), 220, 1400) * 0.24
    env = np.sin(np.pi * tt / dur) ** 0.8
    return (whine + wind) * env * 0.50

def sfx_target_lock(dur=0.70):
    n = int(dur * SR); out = np.zeros(n)
    for j, f in enumerate([880, 1318.5]):
        tt = np.arange(int(0.24 * SR)) / SR
        put(out, j * 0.11, np.sin(2 * np.pi * f * tt) * env_ad(len(tt), 0.002, 0.08), 0.46)
    return out

def sfx_spotlight(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    click = band(rng.standard_normal(int(0.04 * SR)), 1200, 6200) * env_ad(int(0.04 * SR), 0.001, 0.012)
    hum = np.sin(2 * np.pi * 220 * tt) * env_ad(n, 0.02, 0.22) * 0.20
    out = hum.copy(); put(out, 0, click, 0.65)
    return out

SFX_MAP = {
    'whoosh': sfx_whoosh, 'prop_hum': sfx_prop_hum, 'ping': sfx_ping,
    'chalk_dots': sfx_chalk_dots, 'slam': sfx_slam, 'cross_boom': sfx_cross_boom,
    'plane_fall': sfx_plane_fall, 'target_lock': sfx_target_lock, 'spotlight': sfx_spotlight,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.82)

# ---------------- Anlatım + Ducking + Miks (anlatım > efekt > müzik, -14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

# Voice activity envelope ile otomatik ducking
win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.54 * active

# Fısıltı (32.3..35.75s) ve İç Çekme (47.3..48.6s) anlarında ekstra ducking!
duck[int(32.3 * SR):int(35.75 * SR)] *= 0.28
duck[int(47.3 * SR):int(48.65 * SR)] *= 0.35

v_rms = np.sqrt(np.mean(v ** 2) + 1e-12)
m_rms = np.sqrt(np.mean(music ** 2) + 1e-12)
s_rms = np.sqrt(np.mean(sfx ** 2) + 1e-12)

music_scaled = music * (v_rms / m_rms) * 0.16 * duck
sfx_scaled   = sfx   * (v_rms / s_rms) * 0.25

save(story / 'audio' / 'music.wav', music_scaled)
save(story / 'audio' / 'sfx.wav', sfx_scaled)
raw_mix = story / 'audio' / 'mix_raw.wav'
final_mix = story / 'audio' / 'mix.wav'
save(raw_mix, v + music_scaled + sfx_scaled)

# -14 LUFS, TP -2.3 loudnorm
subprocess.run([
    'ffmpeg', '-y', '-v', 'error', '-i', str(raw_mix),
    '-af', 'loudnorm=I=-14:TP=-2.3:LRA=9',
    '-ar', str(SR), '-ac', '2', str(final_mix)
], check=True)
raw_mix.unlink(missing_ok=True)
print('OK mix ->', final_mix)

# mix.py — Pratfall Etkisi (1966 Elliot Aronson) için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/pratfall-etkisi/audio/mix.py stories/pratfall-etkisi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(1966)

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

# ---------------- 1960'lar Özgün Enstrüman Sentezi (Rhodes, Kontrbas, Vibrafon, Fırça Davul)
def rhodes(freq, dur=1.4):
    n = int(dur * SR); t = np.arange(n) / SR
    # Sıcak elektrik piyano: temel + hafif tine (7. harmonik hızlı sönüm) + yumuşak tremolo
    x = (np.sin(2 * np.pi * freq * t)
         + 0.28 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 4.5)
         + 0.12 * np.sin(2 * np.pi * freq * 7 * t) * np.exp(-t * 24))
    trem = 0.90 + 0.10 * np.sin(2 * np.pi * 4.2 * t)
    return x * trem * env_ad(n, 0.008, dur * 0.45) * 0.36

def upright_bass(freq, dur=0.52):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.42 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 7)
         + 0.15 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 14))
    return band(x, 45, 520) * env_ad(n, 0.006, dur * 0.42) * 0.72

def vibraphone(freq, dur=0.85):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.18 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 12)
    vib = 0.88 + 0.12 * np.sin(2 * np.pi * 5.6 * t)
    return x * vib * env_ad(n, 0.004, dur * 0.42) * 0.32

def brush_hat(dur=0.14):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 3200, 9500) * env_ad(n, 0.003, dur * 0.35) * 0.24

def soft_kick():
    n = int(0.24 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (55 + 48 * np.exp(-t * 32)) * t) * env_ad(n, 0.002, 0.11) * 0.55

# ---------------- Fa Majör / Re Minör 1960'lar Akışkan Skor (104 bpm, bölümlere göre gelişen)
HZ = {
    'C2': 65.4, 'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'Bb2': 116.5,
    'C3': 130.8, 'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1,
    'C4': 261.6, 'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.2, 'C5': 523.3,
}

def chord(buf, t, notes, dur=1.6, g=0.55):
    for j, nt in enumerate(notes):
        put(buf, t + j * 0.018, rhodes(HZ[nt], dur), g / len(notes) * 1.45)

music = np.zeros(N)
beat = 60.0 / 104.0

# Bölüm 1: Hook (0..5.1s) — meraklı vibrafon + yumuşak bas
hook_vibe = ['F4', 'A4', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'E4', 'D4']
t = 0.0; k = 0
while t < 5.10:
    put(music, t, vibraphone(HZ[hook_vibe[k % len(hook_vibe)]], 0.65), 0.36)
    if k % 2 == 0: put(music, t, upright_bass(HZ[['F2', 'C2', 'D2', 'G2'][(k // 2) % 4]], 0.55), 0.44)
    if k % 4 == 0: chord(music, t, ['F3', 'A3', 'C4', 'E4'], 1.4, 0.42)
    t += beat * 0.5; k += 1

# Bölüm 2: 1966 Deney Kurulumu & Dinleme Odası & %92 (5.1..19.1s) — yürüyen 1960'lar caz kontrbas + Rhodes
prog2 = [
    (['D3', 'F3', 'A3', 'C4'], ['D2', 'F2', 'A2', 'G2']),
    (['G3', 'Bb3', 'D4', 'F4'], ['G2', 'Bb2', 'D2', 'C2']),
    (['C3', 'E3', 'G3', 'Bb3'], ['C2', 'E2', 'G2', 'Bb2']),
    (['F3', 'A3', 'C4', 'E4'], ['F2', 'A2', 'C3', 'G2']),
]
bar = 0
while t < 19.08:
    ch, bs = prog2[bar % len(prog2)]
    chord(music, t, ch, beat * 3.8, 0.48)
    for b in range(4):
        bt = t + b * beat
        if bt >= 19.08: break
        put(music, bt, upright_bass(HZ[bs[b]], beat * 0.9), 0.48)
        if b in (1, 3): put(music, bt, brush_hat(0.14), 0.34)
        if b == 0: put(music, bt, soft_kick(), 0.34)
        if t > 14.3 and b % 2 == 0:
            put(music, bt + beat * 0.5, vibraphone(HZ[ch[(b + 1) % len(ch)]], 0.5), 0.32)
    t += beat * 4; bar += 1

# Bölüm 3: Sakarlık & Ters Köşe (19.1..33.0s) — hafif gerilimden sıcak neşeli yükselişe!
while t < 33.00:
    is_up = t >= 27.3
    ch = ['F3', 'A3', 'C4', 'E4'] if is_up else ['D3', 'F3', 'A3', 'C4']
    bs = ['F2', 'A2', 'C3', 'D2'] if is_up else ['D2', 'A2', 'F2', 'E2']
    chord(music, t, ch, beat * 3.5, 0.54 if is_up else 0.40)
    for b in range(4):
        bt = t + b * beat
        if bt >= 33.00: break
        put(music, bt, upright_bass(HZ[bs[b]], beat * 0.9), 0.52 if is_up else 0.40)
        if is_up:
            put(music, bt, brush_hat(0.12), 0.38)
            put(music, bt + beat * 0.5, vibraphone(HZ[['F4', 'A4', 'C5', 'D4'][b]], 0.65), 0.36)
    t += beat * 4

# Bölüm 4: Fısıltı & Ortalama Aday Düşüşü (33.0..42.6s) — fısıltıda boşluk, sonra minör ciddi nabız
t = 34.80
while t < 42.62:
    ch = ['D3', 'F3', 'A3'] if t < 39.5 else ['G3', 'Bb3', 'D4']
    chord(music, t, ch, beat * 3.2, 0.42)
    for b in range(4):
        bt = t + b * beat
        if bt >= 42.62: break
        put(music, bt, upright_bass(HZ['D2' if b % 2 == 0 else 'A2'], beat * 0.85), 0.46)
    t += beat * 4

# Bölüm 5: Cam Duvar Yıkımı & Sıcak Kafe Finali (42.6..DUR) — duygusal çözülme ve sıcak kapanış
prog5 = [
    (['Bb3', 'D4', 'F4', 'A4'], ['Bb2', 'D2', 'F2', 'A2']),
    (['C3', 'E3', 'G3', 'Bb3'], ['C2', 'E2', 'G2', 'Bb2']),
    (['F3', 'A3', 'C4', 'E4'], ['F2', 'A2', 'C3', 'F2']),
]
bar = 0
while t < DUR - 0.6:
    ch, bs = prog5[bar % len(prog5)]
    chord(music, t, ch, beat * 3.8, 0.58)
    for b in range(4):
        bt = t + b * beat
        if bt >= DUR - 0.5: break
        put(music, bt, upright_bass(HZ[bs[b]], beat * 0.95), 0.48)
        put(music, bt, brush_hat(0.15), 0.30)
        if b in (0, 2): put(music, bt, vibraphone(HZ[ch[b % len(ch)]], 0.9), 0.32)
    t += beat * 4; bar += 1

# Yumuşak son 1.2 sn müzik bitişi (soruyla temiz kapanış)
fade_n = int(1.2 * SR)
music[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)

# ---------------- Olaya Bağlı Ses Efektleri (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.34):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = band(rng.standard_normal(n), 280, 2600)
    return noise * np.sin(np.pi * tt / dur) ** 1.6 * 0.45

def sfx_splash(dur=0.95):
    n = int(dur * SR); tt = np.arange(n) / SR
    burst = band(rng.standard_normal(n), 700, 4800) * env_ad(n, 0.01, 0.24)
    drops = sum(np.sin(2 * np.pi * (420 + 260 * np.exp(-np.maximum(0, tt - i * 0.06) * 28)) * np.maximum(0, tt - i * 0.06))
                * np.exp(-np.maximum(0, tt - i * 0.06) * 22) * (tt >= i * 0.06) for i in range(6)) * 0.14
    return (burst * 0.55 + drops) * 0.72

def sfx_chair(dur=0.80):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 340 + 180 * np.sin(tt * 9) + 60 * tt
    creak = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.04 * tt)) * env_ad(n, 0.04, 0.32)
    scrape = band(rng.standard_normal(n), 450, 2200) * env_ad(n, 0.03, 0.28)
    return (creak * 0.32 + scrape * 0.38) * 0.65

def sfx_ding(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1046.5 * tt) + 0.35 * np.sin(2 * np.pi * 2093 * tt)) * env_ad(n, 0.002, 0.22) * 0.45

def sfx_chime_up(dur=0.90):
    n = int(dur * SR); out = np.zeros(n)
    for j, f in enumerate([523.3, 659.3, 784.0, 1046.5]):
        put(out, j * 0.09, vibraphone(f, 0.55), 0.75)
    return out

def sfx_buzzer(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 148 * tt)) * 0.35 + np.sin(2 * np.pi * 155 * tt) * 0.35
    return band(x, 120, 1400) * env_ad(n, 0.01, 0.38) * 0.52

def sfx_drop_thud(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    slide = np.sin(2 * np.pi * (240 * np.exp(-tt * 4.5) + 45) * tt) * env_ad(n, 0.01, 0.38)
    thud = np.sin(2 * np.pi * (75 * np.exp(-np.maximum(0, tt - 0.22) * 20) + 38) * np.maximum(0, tt - 0.22)) * (tt >= 0.22) * np.exp(-np.maximum(0, tt - 0.22) * 9)
    return (slide * 0.4 + thud * 0.7) * 0.70

def sfx_glass_break(dur=1.05):
    n = int(dur * SR); tt = np.arange(n) / SR
    hit = band(rng.standard_normal(n), 2200, 10500) * env_ad(n, 0.002, 0.16) * 0.65
    shards = np.zeros(n)
    for i in range(14):
        f = 2400 + (i * 413) % 3600
        d = 0.03 + (i * 0.042)
        m = tt >= d
        shards += np.sin(2 * np.pi * f * np.maximum(0, tt - d)) * np.exp(-np.maximum(0, tt - d) * 18) * m * 0.09
    return (hit + shards) * 0.72

def sfx_tape_click(dur=0.22):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 1200, 6000) * env_ad(n, 0.001, 0.025) * 0.42

def sfx_ice_shimmer(dur=1.1):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 1760 * tt) + 0.6 * np.sin(2 * np.pi * 2349 * tt)) * np.sin(np.pi * tt / dur)
    return x * 0.16

def sfx_cup_clink(dur=0.50):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2680 * tt) + 0.5 * np.sin(2 * np.pi * 3840 * tt)) * env_ad(n, 0.002, 0.09) * 0.34

SFX_MAP = {
    'whoosh': sfx_whoosh, 'splash': sfx_splash, 'chair': sfx_chair, 'ding': sfx_ding,
    'chime_up': sfx_chime_up, 'buzzer': sfx_buzzer, 'drop_thud': sfx_drop_thud,
    'glass_break': sfx_glass_break, 'tape_click': sfx_tape_click,
    'ice_shimmer': sfx_ice_shimmer, 'cup_clink': sfx_cup_clink,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.85)

# ---------------- Anlatım + Ducking + Miks (anlatım > efekt > müzik, -14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

# Voice activity envelope ile otomatik ducking
win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.52 * active
# Fısıltı anında (33.0..34.8s) müziği ekstra kıs!
i_w1, i_w2 = int(32.9 * SR), int(34.85 * SR)
duck[i_w1:i_w2] *= 0.25

# Seviyeler: anlatım baskın, efekt -11 dB civarı, müzik -17 dB civarı + ducking
v_rms = np.sqrt(np.mean(v ** 2) + 1e-12)
m_rms = np.sqrt(np.mean(music ** 2) + 1e-12)
s_rms = np.sqrt(np.mean(sfx ** 2) + 1e-12)

music_scaled = music * (v_rms / m_rms) * 0.16 * duck
sfx_scaled   = sfx   * (v_rms / s_rms) * 0.26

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

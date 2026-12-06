# mix.py — 1518 Strasbourg Dans Vebası için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/dans-vebasi/audio/mix.py stories/dans-vebasi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(1518)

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

# ---------------- Özgün enstrüman sentezi (16. yy kuzey Avrupa + modern psikoloji gerilimi)
def pizz(freq, dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.45 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 10)
         + 0.2 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 16))
    return x * env_ad(n, 0.003, dur * 0.35) * 0.7

def lute(freq, dur=0.7):
    n = int(dur * SR); p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.995
    return out * env_ad(n, 0.002, dur * 0.45) * 0.55

def bell_pulse(freq, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2.003 * t)
    return x * env_ad(n, 0.008, dur * 0.38) * 0.45

def tabor(kind='low'):
    n = int(0.32 * SR); t = np.arange(n) / SR
    if kind == 'low':
        return np.sin(2 * np.pi * (62 + 52 * np.exp(-t * 28)) * t) * env_ad(n, 0.002, 0.14) * 0.85
    return band(rng.standard_normal(n), 900, 3800) * env_ad(n, 0.001, 0.04) * 0.42

def warm_pad(freq, dur, amp=0.065):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.5 * np.sin(2 * np.pi * freq * 1.5 * t)
         + 0.35 * np.sin(2 * np.pi * freq * 1.004 * t))
    fade = np.minimum(1, np.minimum(t / 0.7, (dur - t) / 0.7))
    return band(x, 60, 750) * amp * fade

# ---------------- Senaryo akışına göre gelişen özgün skor (La Dorian / A minör, 112 bpm)
HZ = {
    'A1': 55.0, 'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0,
    'A2': 110.0, 'B2': 123.5, 'C3': 130.8, 'D3': 146.8, 'E3': 164.8, 'F#3': 185.0, 'G3': 196.0,
    'A3': 220.0, 'B3': 246.9, 'C4': 261.6, 'D4': 293.7, 'E4': 329.6, 'F#4': 370.0, 'G4': 392.0, 'A4': 440.0,
}

music = np.zeros(N)
beat = 60.0 / 112.0

# Bölüm sınırları (cues/senaryo akışı)
t_alley  = 5.46
t_stage  = 17.08
t_fall   = 23.42
t_studio = 27.66
t_brain  = 38.36
t_loop   = 43.44

# 1. Hook (0..t_alley): gizemli pizzicato nabız + A2 ped
hook_notes = ['A3', 'E4', 'C4', 'B3', 'A3', 'G3', 'E3', 'A3']
t = 0.0; k = 0
while t < t_alley:
    put(music, t, pizz(HZ[hook_notes[k % len(hook_notes)]], 0.45), 0.36)
    if k % 2 == 0: put(music, t, tabor('low'), 0.38)
    t += beat * 0.5; k += 1
put(music, 0.0, warm_pad(HZ['A2'], t_alley + 0.5, 0.065))

# 2. Sokak & Büyüyen Kalabalık (t_alley..t_stage): hipnotik, tırmanan ortaçağ lavta arpeji
dance_notes = ['A3', 'C4', 'D4', 'E4', 'D4', 'C4', 'B3', 'G3']
k = 0
while t < t_stage:
    intens = 0.28 + 0.22 * ((t - t_alley) / (t_stage - t_alley))
    put(music, t, lute(HZ[dance_notes[k % len(dance_notes)]], 0.52), intens)
    if k % 2 == 0: put(music, t, tabor('low'), 0.35 + 0.15 * ((t - t_alley) / (t_stage - t_alley)))
    if k % 4 == 2 and t > 13.0: put(music, t, tabor('rim'), 0.32)
    t += beat * 0.5; k += 1
put(music, t_alley, warm_pad(HZ['D2'], t_stage - t_alley + 0.5, 0.06))

# 3. Belediye Sahnesi (t_stage..t_fall): ironik-canlı davul + lavta doruğu
stage_notes = ['D4', 'F#4', 'G4', 'A4', 'G4', 'F#4', 'E4', 'D4']
k = 0
while t < t_fall:
    put(music, t, lute(HZ[stage_notes[k % len(stage_notes)]], 0.48), 0.42)
    if k % 2 == 0: put(music, t, tabor('low'), 0.52)
    if k % 2 == 1: put(music, t, tabor('rim'), 0.36)
    t += beat * 0.5; k += 1
put(music, t_stage, warm_pad(HZ['D2'], t_fall - t_stage + 0.3, 0.075))

# 4. Felaket & Yığılma (t_fall..t_studio): ritim kırılır, ağır bas pedi + yavaş vuruş
put(music, t_fall, warm_pad(HZ['A1'], t_studio - t_fall + 0.4, 0.10))
k = 0
while t < t_studio:
    if k % 4 == 0: put(music, t, tabor('low'), 0.48)
    if k % 4 == 2: put(music, t, pizz(HZ['E3'], 0.7), 0.25)
    t += beat * 0.5; k += 1

# 5. Psikoloji Stüdyosu (t_studio..t_loop): analitik, temiz nabız + yükselen armoni
psy_notes = ['A3', 'B3', 'C4', 'E4', 'D4', 'C4', 'B3', 'E3']
put(music, t_studio, warm_pad(HZ['A2'], t_brain - t_studio + 0.5, 0.065))
put(music, t_brain, warm_pad(HZ['E2'], t_loop - t_brain + 0.5, 0.075))
k = 0
while t < t_loop:
    if k % 2 == 0:
        put(music, t, bell_pulse(HZ[psy_notes[k % len(psy_notes)]], 0.8), 0.34)
    if t >= t_brain and k % 2 == 1:
        put(music, t, pizz(HZ[psy_notes[(k + 2) % len(psy_notes)]], 0.45), 0.26)
    if k % 4 == 0:
        put(music, t, tabor('low'), 0.30)
    t += beat * 0.5; k += 1

# 6. Loop Kapanışı (t_loop..DUR): açılışın A minör pizzicato nabzına pürüzsüz dönüş
put(music, t_loop, warm_pad(HZ['A2'], DUR - t_loop, 0.065))
k = 0
while t < DUR - 0.08:
    put(music, t, pizz(HZ[hook_notes[k % len(hook_notes)]], 0.42), 0.34)
    if k % 2 == 0: put(music, t, tabor('low'), 0.34)
    t += beat * 0.5; k += 1

# Seamless loop kenar yumuşatma (ilk/son 40 ms)
xf = int(0.04 * SR)
music[:xf] *= np.linspace(0.5, 1.0, xf)
music[-xf:] *= np.linspace(1.0, 0.5, xf)

# ---------------- Olaya bağlı ses efektleri (cues.json)
sfx = np.zeros(N)
def noise(d): return rng.standard_normal(max(16, int(round(d * SR))))

for c in CUES:
    t0, ty, d = c['t'], c['type'], c.get('dur', 0.4)
    if ty == 'impact':
        nb = int(0.45 * SR); tt = np.arange(nb) / SR
        x = np.sin(2 * np.pi * (55 + 45 * np.exp(-tt * 14)) * tt) * env_ad(nb, 0.002, 0.18)
        put(sfx, t0, x, 0.45)
    elif ty == 'whoosh':
        x = noise(0.35); tt = np.arange(len(x)) / SR
        x = band(x, 320, 3000) * np.sin(np.pi * tt / 0.35) ** 2
        put(sfx, t0, x, 0.28)
    elif ty == 'steps':
        for i in range(int(d * 2.6)):
            ns = int(0.09 * SR)
            st = band(noise(0.09), 180, 950) * env_ad(ns, 0.002, 0.025)
            put(sfx, t0 + i * 0.36, st, 0.22)
    elif ty == 'crowd':
        for i in range(int(d * 5.5)):
            ns = int(0.08 * SR)
            st = band(noise(0.08), 160, 1100) * env_ad(ns, 0.002, 0.024)
            put(sfx, t0 + i * 0.17 + rng.uniform(0, 0.03), st, 0.14 + 0.08 * (i / (d * 5.5)))
    elif ty == 'wood':
        for i in range(2):
            ns = int(0.14 * SR)
            w = band(noise(0.14), 380, 1400) * env_ad(ns, 0.001, 0.035)
            put(sfx, t0 + i * 0.14, w, 0.42)
    elif ty == 'drums':
        for i in range(5):
            put(sfx, t0 + i * 0.25, tabor('low' if i % 2 == 0 else 'rim'), 0.42)
    elif ty == 'boom':
        nb = int(1.0 * SR); tt = np.arange(nb) / SR
        x = np.sin(2 * np.pi * (46 + 28 * np.exp(-tt * 8)) * tt) * env_ad(nb, 0.003, 0.32)
        x += band(noise(1.0), 60, 320) * env_ad(nb, 0.002, 0.12) * 0.35
        put(sfx, t0, x, 0.55)
    elif ty == 'pop':
        nb = int(0.12 * SR); tt = np.arange(nb) / SR
        x = np.sin(2 * np.pi * (420 + 260 * np.exp(-tt * 40)) * tt) * env_ad(nb, 0.002, 0.035)
        put(sfx, t0, x, 0.32)
    elif ty == 'strike':
        nb = int(0.24 * SR); tt = np.arange(nb) / SR
        x = band(noise(0.24), 1200, 4800) * env_ad(nb, 0.001, 0.05) * 0.5 + np.sin(2 * np.pi * 160 * tt) * env_ad(nb, 0.002, 0.07) * 0.45
        put(sfx, t0, x, 0.38)
    elif ty == 'pulse':
        for i in range(4):
            nb = int(0.45 * SR); tt = np.arange(nb) / SR
            x = np.sin(2 * np.pi * (140 + 80 * tt) * tt) * np.sin(np.pi * tt / 0.45) ** 2
            put(sfx, t0 + i * 0.95, x, 0.22)

# ---------------- Miks + otomatik Ducking (anlatım > efekt > müzik)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

# Ses aktivite zarfı (ducking)
hop = SR // 100
rms = np.sqrt(np.mean(v[:len(v) // hop * hop].reshape(-1, hop) ** 2, 1) + 1e-12)
active = (rms > np.percentile(rms, 90) * 0.08).astype(np.float32)
# 180 ms yumuşak attack/release düzleştirme
ker = np.ones(18) / 18
smooth = np.convolve(active, ker, mode='same')
duck = np.interp(np.arange(N) / hop, np.arange(len(smooth)), 1.0 - 0.52 * smooth)

# Seviyeler: Anlatım 0 dB, Efekt ~-12 dB, Müzik ~-17 dB (konuşmada ek ducking)
v_rms = np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2) + 1e-12)
m_rms = np.sqrt(np.mean(music ** 2) + 1e-12)
s_rms = np.sqrt(np.mean(sfx[np.abs(sfx) > 0.005] ** 2) + 1e-12) if np.any(np.abs(sfx) > 0.005) else 1.0

music_lvl = music * (v_rms / m_rms) * 0.16 * duck
sfx_lvl = sfx * (v_rms / s_rms) * 0.24
mix_raw = v + music_lvl + sfx_lvl

out_dir = story / 'audio'
save(out_dir / 'music.wav', music_lvl)
save(out_dir / 'sfx.wav', sfx_lvl)
tmp = out_dir / 'mix_raw.wav'
save(tmp, mix_raw)

# Yayın standardı loudnorm (-14 LUFS, TP -2.0 dB)
final = out_dir / 'mix.wav'
subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-i', str(tmp),
    '-af', 'loudnorm=I=-14:TP=-2.0:LRA=11',
    '-ar', str(SR), '-ac', '2', '-c:a', 'pcm_s16le', str(final)
], check=True)
tmp.unlink(missing_ok=True)
print(f'OK mix written -> {final} ({DUR:.2f} s)')

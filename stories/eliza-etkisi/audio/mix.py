# mix.py — 1966 MIT ELIZA Deneyi & ELIZA Etkisi için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Özgün müzik dili: D minör / F majör 1966 Retro Bilimkurgu-Psikoloji & Sıcak Felt Piyano + Analog Synth Arpej + Sıcak Empati Pad
# Çalıştırma: .venv/bin/python stories/eliza-etkisi/audio/mix.py stories/eliza-etkisi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
words_data = json.load(open(story / 'voice' / 'words.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
WORDS = words_data['words']
N = int(round(DUR * SR))
rng = np.random.default_rng(19660101)

def wtime(target, n=1):
    def norm(s):
        return s.lower().replace('İ', 'i').replace('I', 'ı').strip('"\'“”.,:;!?')
    tgt = norm(target)
    k = 0
    for w in WORDS:
        if norm(w['word']) == tgt:
            k += 1
            if k == n:
                return w['start']
    return 0.0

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

# ---------------- Özgün Enstrümanlar (1966 Analog Pluck Synth, Felt Piyano, Analog Sub Bas, Empati Pad, Mekanik Tick)
def retro_pluck(freq, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    # Yumuşak üçgen + 3. harmonik analog synth dokusu
    x = (np.sin(2 * np.pi * freq * t)
         + 0.36 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 8.0)
         + 0.16 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 14.0))
    return band(x, 180, 3800) * env_ad(n, 0.003, dur * 0.36) * 0.34

def felt_piano(freq, dur=1.25):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.42 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 3.8)
         + 0.14 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 7.5))
    hammer = band(rng.standard_normal(n), 300, 1400) * env_ad(n, 0.001, 0.012) * 0.12
    return band(x + hammer, 100, 2600) * env_ad(n, 0.005, dur * 0.50) * 0.36

def analog_bass(freq, dur=0.58):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.50 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 6.5)
    return band(x, 42, 340) * env_ad(n, 0.006, dur * 0.38) * 0.48

def warm_pad(freq, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    # Hafif detune sıcak analog yaylı-pad
    x = (np.sin(2 * np.pi * freq * t)
         + 0.55 * np.sin(2 * np.pi * (freq * 1.003) * t)
         + 0.38 * np.sin(2 * np.pi * freq * 1.5 * t)
         + 0.20 * np.sin(2 * np.pi * freq * 2.0 * t))
    env = np.minimum(1, t / 0.42) * np.minimum(1, (dur - t) / 0.55)
    return band(x, 140, 1900) * np.maximum(0, env) * 0.19

def mech_tick(dur=0.04):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 2100, 6400) * env_ad(n, 0.001, 0.009) * 0.18

HZ = {
    'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'Bb2': 116.5, 'C3': 130.8,
    'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1, 'C4': 261.6,
    'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.2, 'C5': 523.3,
    'D5': 587.3, 'E5': 659.3, 'F5': 698.5, 'G5': 784.0, 'A5': 880.0,
}

t_mit      = wtime('MIT', 1) or 6.4
t_prog2    = wtime('Program', 2) or 10.6
t_buydu    = wtime('buydu', 1) or 17.6
t_ama      = wtime('Ama', 1) or 18.6
t_sonra2   = wtime('Sonra', 2) or 25.0
t_dedi     = wtime('dedi', 1) or 28.0
t_bakin    = wtime('Bakın', 1) or 29.2
t_eliza2   = wtime('ELIZA', 2) or 34.4
t_sicak    = wtime('sıcak', 1) or 37.8
t_peki     = wtime('Peki', 1) or 39.8
t_degisen  = wtime('değişen', 1) or 45.0

music = np.zeros(N)
beat = 60.0 / 116.0  # 116 bpm — canlı 1966 retro-laboratuvar + modern psikoloji nabzı

# Bölüm 1: 1966 MIT Laboratuvarı Hook (0.00..t_mit) — Meraklı Dm9 retro synth arpej + analog bas
hook_arp  = ['D4', 'A4', 'F4', 'E4', 'D4', 'C5', 'A4', 'G4']
hook_bass = ['D2', 'D2', 'Bb2', 'A2']
t = 0.0; k = 0
while t < t_mit - 0.08:
    put(music, t, retro_pluck(HZ[hook_arp[k % len(hook_arp)]], 0.42), 0.44)
    if k % 4 == 0:
        b = hook_bass[(k // 4) % len(hook_bass)]
        put(music, t, analog_bass(HZ[b], 0.56), 0.44)
        put(music, t, felt_piano(HZ['D4' if b == 'D2' else 'F4'], 1.05), 0.28)
    elif k % 2 == 1:
        put(music, t, mech_tick(), 0.24)
    t += beat * 0.5; k += 1

# Bölüm 2: Profesör Weizenbaum & Diyalog Makinesi (t_mit..t_ama) — Ritmik 1966 keşif + felt piyano
lab_chords = [
    ('D2', ['D4', 'F4', 'A4']),
    ('Bb2', ['D4', 'F4', 'Bb4']),
    ('G2', ['D4', 'G4', 'Bb4']),
    ('A2', ['E4', 'A4', 'C5']),
]
bar = 0
while t < t_ama - 0.12:
    bn, notes = lab_chords[bar % len(lab_chords)]
    put(music, t, analog_bass(HZ[bn], 0.68), 0.40)
    put(music, t, warm_pad(HZ[notes[0]], beat * 2.3), 0.22)
    for idx, nt in enumerate(notes):
        put(music, t + idx * beat * 0.5, retro_pluck(HZ[nt], 0.42), 0.38)
        put(music, t + idx * beat * 0.5, felt_piano(HZ[nt], 0.90), 0.26)
    put(music, t + beat * 1.5, mech_tick(), 0.28)
    t += beat * 2.0; bar += 1

# Bölüm 3: Sekreter Ofisi Doruk & [whispers] (t_ama..t_bakin) — Önce gerilimli nabız, fısıltıda seyrek gizemli boşluk!
t = t_ama; k = 0
off_mel = ['D5', 'A4', 'F4', 'A4', 'Bb4', 'A4', 'G4', 'E4']
while t < t_sonra2 - 0.12:
    put(music, t, retro_pluck(HZ[off_mel[k % len(off_mel)]], 0.40), 0.44)
    if k % 2 == 0:
        put(music, t, analog_bass(HZ['D2' if (k // 4) % 2 == 0 else 'G2'], 0.48), 0.44)
    else:
        put(music, t, mech_tick(), 0.30)
    t += beat * 0.5; k += 1

# Fısıltı aralığı (t_sonra2..t_bakin): sadece çok yumuşak tek pad + seyrek piyano notası (fısıltı kristal net!)
put(music, t_sonra2, warm_pad(HZ['D3'], max(1.4, t_bakin - t_sonra2)), 0.24)
put(music, t_sonra2 + 0.3, felt_piano(HZ['F4'], 1.4), 0.24)
put(music, t_dedi - 0.4, felt_piano(HZ['A4'], 1.2), 0.22)

# Bölüm 4: ELIZA Etkisi — Sıcak F Majör / Dm9 Duygusal Açılım (t_bakin..t_peki)
t = t_bakin + 0.10; bar = 0
emp_chords = [
    ('F2', ['F4', 'A4', 'C5']),
    ('C3', ['E4', 'G4', 'C5']),
    ('Bb2', ['D4', 'F4', 'Bb4']),
    ('A2', ['E4', 'A4', 'C5']),
]
while t < t_peki - 0.10:
    bn, notes = emp_chords[bar % len(emp_chords)]
    warmBoost = 1.15 if t >= t_sicak - 0.2 else 1.0
    put(music, t, warm_pad(HZ[notes[0]], beat * 2.4), 0.32 * warmBoost)
    put(music, t, analog_bass(HZ[bn], 0.72), 0.38)
    for idx, nt in enumerate(notes):
        put(music, t + idx * beat * 0.5, felt_piano(HZ[nt], 1.15), 0.36 * warmBoost)
    put(music, t + beat * 1.5, retro_pluck(HZ[notes[2]], 0.48), 0.32)
    t += beat * 2.0; bar += 1

# Bölüm 5: Günümüz AI Odası & Kusursuz Loop Köprüsü (t_peki..DUR) — Modern ritim -> başlangıçtaki Dm9'a bağlanır!
t = t_peki; k = 0
mod_arp = ['D4', 'F4', 'A4', 'C5', 'Bb4', 'A4', 'G4', 'E4']
while t < DUR - 0.12:
    put(music, t, retro_pluck(HZ[mod_arp[k % len(mod_arp)]], 0.42), 0.42)
    if k % 4 == 0:
        put(music, t, analog_bass(HZ['D2' if (k // 4) % 2 == 0 else 'A2'], 0.54), 0.42)
        put(music, t, felt_piano(HZ[mod_arp[k % len(mod_arp)]], 0.95), 0.30)
    elif k % 2 == 1:
        put(music, t, mech_tick(), 0.24)
    t += beat * 0.5; k += 1

# Kusursuz ses loop'u: baş ve sonda 40ms yumuşak zarf (tıklama sıfır!)
fade_n = int(0.04 * SR)
music[:fade_n] *= np.linspace(0.55, 1.0, fade_n)
music[-fade_n:] *= np.linspace(1.0, 0.55, fade_n)

# ---------------- Olaya Bağlı SFX'ler (CUES ile birebir hizalı!)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = band(rng.standard_normal(n), 300, 2700)
    env = np.sin(np.pi * tt / dur) ** 1.4
    sweep = np.sin(2 * np.pi * np.cumsum(210 + 600 * np.sin(np.pi * tt / dur)) / SR) * 0.14
    return (noise * 0.55 + sweep) * env * 0.68

def sfx_tape_whir(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    whir = np.sin(2 * np.pi * np.cumsum(160 + 220 * (1 - np.exp(-tt * 6))) / SR) * 0.22
    beep = np.sin(2 * np.pi * 880 * tt) * env_ad(n, 0.004, 0.08) * 0.36
    click = band(rng.standard_normal(n), 1500, 5200) * env_ad(n, 0.001, 0.025) * 0.42
    return (whir * np.sin(np.pi * tt / dur) + beep + click) * 0.64

def sfx_teletype(dur=0.90):
    n = int(dur * SR); out = np.zeros(n)
    t0 = 0.0
    while t0 < dur - 0.08:
        m = int(0.04 * SR)
        tk = band(rng.standard_normal(m), 1800, 6200) * env_ad(m, 0.001, 0.008) * 0.52
        put(out, t0, tk, 0.85)
        t0 += 0.07 + float(rng.uniform(0.0, 0.04))
    return out * 0.68

def sfx_pop_badge(dur=0.32):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 420 + 440 * (1 - np.exp(-tt * 22))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.085) * 0.46

def sfx_gear_flip(dur=0.62):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(4):
        m = int(0.09 * SR); tt = np.arange(m) / SR
        clk = band(rng.standard_normal(m), 1200, 4400) * env_ad(m, 0.001, 0.016) * 0.45
        tone = np.sin(2 * np.pi * (440 + i * 110) * tt) * env_ad(m, 0.003, 0.045) * 0.32
        put(out, i * 0.12, clk + tone, 0.78)
    return out

def sfx_shock_hit(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (125 * np.exp(-tt * 15) + 46) * tt) * env_ad(n, 0.002, 0.16)
    crisp = band(rng.standard_normal(n), 900, 3800) * env_ad(n, 0.001, 0.03) * 0.44
    return (sub * 0.85 + crisp) * 0.68

def sfx_warm_aura(dur=1.10):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 587.3 * tt)
         + 0.60 * np.sin(2 * np.pi * 880.0 * tt)
         + 0.38 * np.sin(2 * np.pi * 1174.7 * tt))
    return x * np.sin(np.pi * tt / dur) * env_ad(n, 0.08, dur * 0.48) * 0.32

def sfx_chat_ping(dur=0.40):
    n = int(dur * SR); out = np.zeros(n)
    for i, freq in enumerate([698.5, 1046.5]):
        m = int(0.18 * SR); tt = np.arange(m) / SR
        put(out, i * 0.09, np.sin(2 * np.pi * freq * tt) * env_ad(m, 0.003, 0.065) * 0.42, 0.85)
    return out

SFX_MAP = {
    'whoosh': sfx_whoosh, 'tape_whir': sfx_tape_whir, 'teletype': sfx_teletype,
    'pop_badge': sfx_pop_badge, 'gear_flip': sfx_gear_flip, 'shock_hit': sfx_shock_hit,
    'warm_aura': sfx_warm_aura, 'chat_ping': sfx_chat_ping,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.76)

# ---------------- Anlatım + Ducking + Miks (anlatım > efekt > müzik, -14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.56 * active

# Vokal efekt anlarında ekstra ducking: [chuckles], [whispers] ve [sighs] kristal netliğinde duyulsun!
c_a = max(0, int((t_buydu + 0.15) * SR)); c_b = min(N, int((t_ama + 0.25) * SR))
w_a = max(0, int((t_sonra2 - 0.15) * SR)); w_b = min(N, int((t_dedi + 0.30) * SR))
s_a = max(0, int((t_dedi + 0.15) * SR)); s_b = min(N, int((t_bakin + 0.45) * SR))
duck[c_a:c_b] *= 0.42
duck[w_a:w_b] *= 0.34
duck[s_a:s_b] *= 0.30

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

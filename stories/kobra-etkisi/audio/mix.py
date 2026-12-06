# mix.py — Delhi Kobra Ödülü & Kobra Etkisi için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/kobra-etkisi/audio/mix.py stories/kobra-etkisi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(2001)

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

# ---------------- Özgün Enstrüman Sentezi: 19. yy Delhi (Sitar/Santur + Tabla + Tanpura Drone) -> Modern Analitik Marimba/Pluck
def sitar_pluck(freq, dur=0.55, bend=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = freq * (1.0 + bend * np.exp(-t * 11.0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    # Sitarın karakteristik jawari (parlak üst harmonik) tınısı
    x = (np.sin(ph)
         + 0.58 * np.sin(2 * ph) * np.exp(-t * 5.0)
         + 0.42 * np.sin(3 * ph) * np.exp(-t * 7.5)
         + 0.28 * np.sin(5 * ph) * np.exp(-t * 12.0)
         + 0.16 * np.sin(7 * ph) * np.exp(-t * 18.0))
    return band(x, 160, 4800) * env_ad(n, 0.003, dur * 0.36) * 0.36

def tabla_bayan(dur=0.28, pitch=108.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = pitch * (1.0 + 0.36 * np.exp(-t * 20.0))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.30 * np.sin(2 * ph) * np.exp(-t * 16)
    return x * env_ad(n, 0.002, 0.11) * 0.52

def tabla_dayan(dur=0.14, pitch=312.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * pitch * t) + 0.45 * np.sin(2 * np.pi * pitch * 2.02 * t) * np.exp(-t * 28)
    tap = band(rng.standard_normal(n), 1500, 5200) * env_ad(n, 0.001, 0.012) * 0.28
    return (x * env_ad(n, 0.001, 0.048) * 0.42 + tap)

def tanpura_pad(freq, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    shimmer = 1.0 + 0.08 * np.sin(2 * np.pi * 2.2 * t)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.32 * np.sin(2 * np.pi * freq * 1.5 * t)
         + 0.22 * np.sin(2 * np.pi * freq * 2.0 * t)) * shimmer
    env = np.minimum(1, t / 0.18) * np.minimum(1, (dur - t) / 0.35)
    return band(x, 90, 1600) * np.maximum(0, env) * 0.20

def marimba(freq, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 24)
    return x * env_ad(n, 0.002, dur * 0.30) * 0.38

def modern_bass(freq, dur=0.50):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.24 * np.sin(2 * np.pi * freq * 2 * t)
    return band(x, 48, 280) * env_ad(n, 0.008, dur * 0.45) * 0.52

# Hint Bhairav / Hicaz-karakterli D dizisi: D, Eb, F#, G, A, Bb, C#, D
HZ = {
    'D2': 73.4, 'G2': 98.0, 'A2': 110.0, 'Bb2': 116.5, 'C3': 130.8,
    'D3': 146.8, 'Eb3': 155.6, 'F3': 174.6, 'F#3': 185.0, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1,
    'C4': 261.6, 'C#4': 277.2, 'D4': 293.7, 'Eb4': 311.1, 'E4': 329.6, 'F#4': 369.99, 'G4': 392.0, 'A4': 440.0, 'Bb4': 466.2,
}

music = np.zeros(N)
beat = 60.0 / 122.0  # 122 bpm — canlı, akıcı, merak uyandıran tempo

# Bölüm 1: Hook — Delhi Meydanı (0.00..4.18s) — Dikkat çekici sitar + tabla açılış motifi (Loop'a bağlanır!)
hook_mel = ['D4', 'Eb4', 'F#4', 'A4', 'G4', 'F#4', 'Eb4', 'D4']
t = 0.0; k = 0
put(music, 0.0, tanpura_pad(HZ['D3'], 4.3), 0.34)
while t < 4.15:
    nt = hook_mel[k % len(hook_mel)]
    put(music, t, sitar_pluck(HZ[nt], 0.46, bend=0.05 if k % 2 else -0.03), 0.48)
    if k % 2 == 0: put(music, t, tabla_bayan(0.24, 108.0), 0.46)
    else:          put(music, t, tabla_dayan(0.12, 315.0), 0.42)
    t += beat * 0.5; k += 1

# Bölüm 2: Sömürge Ödül Bürosu (4.18..13.98s) — Düzenli, meraklı kurulum ritmi (sitar + yürüyen tabla)
mel2 = ['D4', 'F#4', 'A4', 'G4', 'F#4', 'D4', 'Eb4', 'F#4']
bar = 0
while t < 13.95:
    put(music, t, tanpura_pad(HZ['D3' if bar % 2 == 0 else 'A2'], beat * 4.1), 0.28)
    for b in range(4):
        bt = t + b * beat
        if bt >= 13.95: break
        if b in (0, 2): put(music, bt, tabla_bayan(0.24, 105.0 if b == 0 else 120.0), 0.44)
        if b in (1, 3): put(music, bt, tabla_dayan(0.12, 310.0), 0.40)
        put(music, bt, sitar_pluck(HZ[mel2[(bar * 4 + b) % len(mel2)]], 0.42), 0.36)
        put(music, bt + beat * 0.5, tabla_dayan(0.09, 340.0), 0.22)
    t += beat * 4; bar += 1

# Bölüm 3: Gizli Hint Avlusu / Kobra Çiftliği (13.98..21.62s) — Kurnaz, hızlanan sitar + oynak tabla
mel3 = ['A4', 'Bb4', 'A4', 'G4', 'F#4', 'G4', 'A4', 'F#4']
bar = 0
while t < 21.58:
    put(music, t, tanpura_pad(HZ['G2' if bar % 2 else 'D3'], beat * 4.0), 0.30)
    for step in range(8):
        st = t + step * beat * 0.5
        if st >= 21.58: break
        put(music, st, sitar_pluck(HZ[mel3[(bar * 8 + step) % len(mel3)]], 0.32, bend=0.04 if step % 3 == 0 else 0), 0.42)
        if step in (0, 3, 6): put(music, st, tabla_bayan(0.22, 114.0), 0.46)
        if step in (2, 5, 7): put(music, st, tabla_dayan(0.11, 330.0), 0.44)
    t += beat * 4; bar += 1

# Bölüm 4: Ödül İptali & Delhi Çarşı Sokağı Kaosu — DORUK (21.62..29.62s) — Yüksek enerji, yoğun tabla + gerilimli sitar
mel4 = ['D4', 'Eb4', 'F#4', 'G4', 'Bb4', 'A4', 'G4', 'F#4']
bar = 0
while t < 29.58:
    is_chaos = t >= 24.85
    put(music, t, tanpura_pad(HZ['A2' if is_chaos else 'D3'], beat * 2.1), 0.38 if is_chaos else 0.32)
    for step in range(4):
        st = t + step * beat * 0.5
        if st >= 29.58: break
        nt = mel4[(bar * 4 + step) % len(mel4)]
        put(music, st, sitar_pluck(HZ[nt], 0.30, bend=0.06 if is_chaos else 0.02), 0.52 if is_chaos else 0.44)
        if step in (0, 2): put(music, st, tabla_bayan(0.24, 98.0 if is_chaos else 108.0), 0.58 if is_chaos else 0.48)
        put(music, st + beat * 0.25, tabla_dayan(0.09, 355.0 if is_chaos else 315.0), 0.42 if is_chaos else 0.30)
    t += beat * 2; bar += 1

# Bölüm 5: "Bakın, mesele..." Psikoloji Stüdyosu & Modern Yazılım Ofisi (29.62..49.00s) — Temiz, zeki modern marimba + sıcak bas!
prog5 = [
    (['D4', 'F#4', 'A4'], 'D3'),
    (['G3', 'B3' if 'B3' in HZ else 'Bb3', 'D4'], 'G2'),
    (['A3', 'C#4', 'E4'], 'A2'),
    (['D4', 'F#4', 'A4'], 'D3'),
]
bar = 0
while t < 48.95:
    ch, bs = prog5[bar % len(prog5)]
    for b in range(4):
        bt = t + b * beat
        if bt >= 48.95: break
        put(music, bt, modern_bass(HZ[bs], beat * 0.85), 0.46)
        put(music, bt, marimba(HZ[ch[b % len(ch)]], 0.42), 0.40)
        put(music, bt + beat * 0.5, marimba(HZ[ch[(b + 1) % len(ch)]], 0.32), 0.26)
        if b in (0, 2): put(music, bt, tabla_bayan(0.18, 96.0), 0.30)
        if b in (1, 3): put(music, bt, tabla_dayan(0.09, 320.0), 0.28)
    t += beat * 4; bar += 1

# Bölüm 6: Fısıltı & Loop Kapanışı (49.00..DUR) — Yumuşak çözülüp başlangıçtaki D Bhairav sitar motifine akar!
k = 0
while t < DUR:
    nt = hook_mel[k % len(hook_mel)]
    ramp = 0.28 + 0.22 * max(0.0, (t - 51.0) / max(0.5, DUR - 51.0))
    put(music, t, sitar_pluck(HZ[nt], 0.44, bend=0.03), ramp)
    if k % 2 == 0 and t > 51.0: put(music, t, tabla_bayan(0.22, 108.0), 0.34)
    t += beat * 0.5; k += 1

# ---------------- Olaya Bağlı Ses Efektleri (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.44):
    n = int(dur * SR); tt = np.arange(n) / SR
    return band(rng.standard_normal(n), 280, 2800) * np.sin(np.pi * tt / dur) ** 1.6 * 0.44

def sfx_hiss(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.sin(np.pi * tt / dur) ** 1.2 * (0.7 + 0.3 * np.sin(2 * np.pi * 12 * tt))
    return band(rng.standard_normal(n), 2600, 7400) * env * 0.38

def sfx_coins(dur=0.75):
    n = int(dur * SR); out = np.zeros(n)
    freqs = [2637, 3136, 3520, 4186, 3322]
    for i in range(6):
        m = int(0.16 * SR); tt = np.arange(m) / SR
        f = freqs[i % len(freqs)]
        clink = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 1.48 * tt)) * env_ad(m, 0.001, 0.045)
        put(out, i * (dur / 7.5), clink, 0.36)
    return out

def sfx_pop_card(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 340 + 540 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.09) * 0.50

def sfx_baskets(dur=1.45):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(4):
        m = int(0.18 * SR); tt = np.arange(m) / SR
        pop = np.sin(2 * np.pi * (240 + 380 * np.exp(-tt * 22)) * tt) * env_ad(m, 0.003, 0.06)
        rust = band(rng.standard_normal(m), 900, 3400) * env_ad(m, 0.005, 0.05) * 0.30
        put(out, i * 0.28, pop * 0.45 + rust, 0.72)
    return out

def sfx_stamp(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (115 * np.exp(-tt * 22) + 42) * tt) * env_ad(n, 0.001, 0.16)
    slap = band(rng.standard_normal(n), 450, 2400) * env_ad(n, 0.001, 0.032) * 0.65
    return (thud * 0.85 + slap * 0.55) * 0.85

def sfx_swarm(dur=2.80):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(5):
        put(out, i * 0.48, sfx_hiss(0.70), 0.58)
    rumble = band(rng.standard_normal(n), 140, 620) * np.sin(np.pi * np.arange(n) / n) * 0.22
    return out + rumble

def sfx_thud(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (88 * np.exp(-tt * 18) + 36) * tt) * env_ad(n, 0.002, 0.18) * 0.68

def sfx_scale_tip(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    creak = np.sin(2 * np.pi * (380 - 150 * (tt / dur)) * tt) * env_ad(n, 0.02, 0.35) * 0.28
    clink = sfx_coins(0.45)
    out = creak.copy(); put(out, 0.32, clink, 0.75)
    return out

def sfx_typing(dur=3.40):
    n = int(dur * SR); out = np.zeros(n)
    t0 = 0.0
    while t0 < dur - 0.08:
        m = int(0.035 * SR)
        ck = band(rng.standard_normal(m), 1800, 6800) * env_ad(m, 0.001, 0.009)
        put(out, t0, ck, 0.32)
        t0 += 0.065 + float(rng.uniform(0.0, 0.045))
    return out

def sfx_ding(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1318.5 * tt) + 0.35 * np.sin(2 * np.pi * 2637.0 * tt)) * env_ad(n, 0.002, 0.18) * 0.44

SFX_MAP = {
    'whoosh': sfx_whoosh, 'hiss': sfx_hiss, 'coins': sfx_coins, 'pop_card': sfx_pop_card,
    'baskets': sfx_baskets, 'stamp': sfx_stamp, 'swarm': sfx_swarm, 'thud': sfx_thud,
    'scale_tip': sfx_scale_tip, 'typing': sfx_typing, 'ding': sfx_ding,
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
duck = 1.0 - 0.56 * active

# Vokal efekt anlarında ekstra ducking: [laughs] 13.15..14.10s, [gasps] 24.20..24.85s, [whispers] 48.95..53.60s!
duck[int(13.15 * SR):int(14.10 * SR)] *= 0.42
duck[int(24.20 * SR):int(24.85 * SR)] *= 0.35
duck[int(48.95 * SR):min(N, int(53.65 * SR))] *= 0.45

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

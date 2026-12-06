# mix.py — Taze Başlangıç Etkisi & Sahte Umut Sendromu (2027 Yılbaşı Özel)
# Özgün kodla üretilen yılbaşı müziği (çelesta + kış çanları + sıcak pizzicato + kontrbas + sleigh shaker), olaya bağlı yılbaşı SFX'leri ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/taze-baslangic-2027/audio/mix.py stories/taze-baslangic-2027
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(20270101)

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

# ---------------- Özgün Yılbaşı 2027 Enstrümanları (Telifsiz, %100 Özgün Sentez!)
def celesta(freq, dur=0.72):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.34 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 9)
         + 0.18 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 15)
         + 0.10 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 22))
    return band(x, 260, 6800) * env_ad(n, 0.002, dur * 0.36) * 0.34

def pizz_ny(freq, dur=0.30):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.45 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 15)
         + 0.18 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 24))
    return band(x, 120, 3600) * env_ad(n, 0.002, dur * 0.24) * 0.42

def warm_bass(freq, dur=0.95):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.38 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 5)
    return band(x, 45, 520) * env_ad(n, 0.008, dur * 0.55) * 0.38

def sleigh_shake(dur=0.14):
    # Parlak kış çıngırağı (sleigh bells — yüksek harmonik ziller + yumuşak gürültü)
    n = int(dur * SR); t = np.arange(n) / SR
    x = band(rng.standard_normal(n), 4200, 10500) * 0.55
    for f0 in [3480, 4120, 5260, 6410]:
        x += 0.12 * np.sin(2 * np.pi * f0 * t)
    return x * env_ad(n, 0.006, 0.042) * 0.22

def warm_pad(freqs, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        vib = 1 + 0.004 * np.sin(2 * np.pi * 4.6 * t)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        x += np.sin(ph) + 0.22 * np.sin(2 * ph)
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.55)
    return band(x, 120, 2200) * np.maximum(0, env) * (0.14 / max(1, len(freqs)))

HZ = {
    'C2': 65.4, 'D2': 73.4, 'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'B2': 123.5,
    'C3': 130.8, 'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'B3': 246.9,
    'C4': 261.6, 'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'F#4': 370.0, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9,
    'C5': 523.3, 'D5': 587.3, 'E5': 659.3, 'F5': 698.5, 'G5': 784.0, 'A5': 880.0,
}

music = np.zeros(N)
beat = 60.0 / 124.0  # 124 bpm (0.484s) — neşeli, şenlikli yılbaşı nabzı

# Bölüm 1: Hook & 2027 Yılbaşı Kutlaması (0.00..6.20s) — Parlak G Majör Çelesta + Sleigh Bells + Şenlikli Pizzicato!
b1_mel = ['G4', 'B4', 'D5', 'G5', 'F#4', 'A4', 'D5', 'E5', 'G4', 'C5', 'E5', 'D5']
b1_bas = ['G2', 'D2', 'C2', 'D2']
t = 0.0; k = 0
while t < 6.18:
    in_party = t >= 3.20
    put(music, t, celesta(HZ[b1_mel[k % len(b1_mel)]], 0.65), 0.44 if in_party else 0.34)
    put(music, t, pizz_ny(HZ[b1_mel[(k + 2) % len(b1_mel)]], 0.28), 0.36)
    if k % 2 == 0:
        put(music, t, warm_bass(HZ[b1_bas[(k // 4) % len(b1_bas)]], 0.55), 0.36)
    if in_party or k % 2 == 1:
        put(music, t, sleigh_shake(), 0.42 if in_party else 0.24)
    t += beat * 0.5; k += 1

# Bölüm 2: 1 Ocak Ajanda & Taze Başlangıç Etkisi (6.20..22.55s) — Enerjik, yükselen kış vals/pizzicato!
b2_chords = [
    ('G2', ['G4', 'B4', 'D5']),
    ('E2', ['E4', 'G4', 'B4']),
    ('C2', ['C4', 'E4', 'G4']),
    ('D2', ['D4', 'F#4', 'A4']),
]
bar = 0
while t < 22.52:
    bn, ch = b2_chords[bar % len(b2_chords)]
    lift = np.clip((t - 6.20) / 16.0, 0, 1)
    put(music, t, warm_pad([HZ[n] for n in ch], beat * 3.8), 0.24 + 0.14 * lift)
    put(music, t, warm_bass(HZ[bn], 0.72), 0.38)
    for step in range(8):
        st = t + step * beat * 0.5
        if st >= 22.52: break
        nt = ch[step % 3]
        put(music, st, pizz_ny(HZ[nt], 0.28), 0.38)
        if step % 2 == 0:
            put(music, st, celesta(HZ[ch[(step // 2) % 3]], 0.55), 0.28 + 0.10 * lift)
        else:
            put(music, st, sleigh_shake(), 0.24)
    t += beat * 4.0; bar += 1

# Bölüm 3: "Bakın, mesele..." & Polivy-Herman 2002 Sahte Umut Sendromu (22.55..40.85s) — E Minöre dönen meraklı, şişen gerilim!
b3_chords = [
    ('E2', ['E4', 'G4', 'B4']),
    ('C2', ['E4', 'G4', 'C5']),
    ('A2', ['E4', 'A4', 'C5']),
    ('B2', ['F#4', 'A4', 'B4']),
]
bar = 0
while t < 40.80:
    bn, ch = b3_chords[bar % len(b3_chords)]
    # 32..40s balon şişerken ritim sıkılaşır ve tırmanır!
    build = np.clip((t - 32.0) / 8.0, 0, 1)
    put(music, t, warm_bass(HZ[bn], 0.80), 0.42 + 0.12 * build)
    put(music, t, warm_pad([HZ[n] for n in ch], beat * 3.6), 0.26 + 0.16 * build)
    for step in range(8):
        st = t + step * beat * 0.5
        if st >= 40.80: break
        put(music, st, pizz_ny(HZ[ch[step % 3]], 0.26), 0.44 + 0.12 * build)
        if step % 2 == 0 and build > 0.2:
            put(music, st, celesta(HZ[ch[(step + 1) % 3]], 0.42), 0.32 * build)
    t += beat * 4.0; bar += 1

# Bölüm 4: 17 Ocak Çöküşü & Etkileşim Sorusu (40.85..48.55s) — Sade, samimi, yumuşak çelesta & meraklı pizzicato
put(music, 40.90, warm_pad([HZ['E3'], HZ['G3'], HZ['B3']], 3.9), 0.24)
for st, nt in [(41.8, 'E4'), (42.8, 'D4'), (43.8, 'C4'), (44.6, 'B3')]:
    put(music, st, celesta(HZ[nt], 0.95), 0.28)
t = 45.20; k = 0
q_mel = ['E4', 'G4', 'B4', 'A4', 'G4', 'F#4', 'E4', 'B4']
while t < 48.50:
    put(music, t, pizz_ny(HZ[q_mel[k % len(q_mel)]], 0.30), 0.38)
    if k % 2 == 0:
        put(music, t, celesta(HZ[q_mel[k % len(q_mel)]], 0.55), 0.26)
    t += beat * 0.5; k += 1

# Bölüm 5: 2027 Kış Bulvarı (Çözüm) & Yılbaşı Loop Kapanışı (48.55..DUR) — Parlak G Majöre umutlu dönüş + 0.00s'ye dikişsiz bağ!
b5_mel = ['G4', 'B4', 'D5', 'G5', 'E5', 'D5', 'C5', 'B4', 'A4', 'D5', 'F#4', 'A4']
t = 48.58; k = 0
put(music, 48.58, warm_pad([HZ['G3'], HZ['B3'], HZ['D4']], 5.2), 0.32)
put(music, 53.70, warm_pad([HZ['G3'], HZ['D4'], HZ['G4']], max(0.5, DUR - 53.65)), 0.26)
while t < DUR - 0.15:
    is_whisp = t >= 53.65
    g_scale = 0.62 if is_whisp else 1.0
    put(music, t, celesta(HZ[b5_mel[k % len(b5_mel)]], 0.72), 0.42 * g_scale)
    put(music, t, pizz_ny(HZ[b5_mel[(k + 2) % len(b5_mel)]], 0.28), 0.34 * g_scale)
    if k % 4 == 0:
        put(music, t, warm_bass(HZ['G2' if k % 8 == 0 else 'D2'], 0.65), 0.34 * g_scale)
    if not is_whisp and k % 2 == 1:
        put(music, t, sleigh_shake(), 0.32)
    t += beat * 0.5; k += 1

# Dikişsiz loop uçları (tıklama sıfır!)
fade_n = int(0.04 * SR)
music[:fade_n] *= np.linspace(0.55, 1.0, fade_n)
music[-fade_n:] *= np.linspace(1.0, 0.55, fade_n)

# ---------------- Olaya Bağlı Yılbaşı SFX'leri (CUES ile birebir senkron!)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = band(rng.standard_normal(n), 300, 2800)
    env = np.sin(np.pi * tt / dur) ** 1.4
    sweep = np.sin(2 * np.pi * np.cumsum(210 + 640 * np.sin(np.pi * tt / dur)) / SR) * 0.14
    return (noise * 0.55 + sweep) * env * 0.66

def sfx_bell_spark(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    b = (np.sin(2 * np.pi * 784.0 * tt) + 0.55 * np.sin(2 * np.pi * 1174.7 * tt) + 0.4 * np.sin(2 * np.pi * 1568.0 * tt))
    return b * env_ad(n, 0.003, 0.24) * 0.38 + sleigh_shake(min(dur, 0.22))[:n] if dur <= 0.22 else (b * env_ad(n, 0.003, 0.24) * 0.38)

def sfx_confetti_pop(dur=0.75):
    # Konfeti topu PAT! + parlak kâğıt hışırtısı & havai fişek pırıltısı
    n = int(dur * SR); tt = np.arange(n) / SR
    pop = np.sin(2 * np.pi * (165 * np.exp(-tt * 22) + 52) * tt) * env_ad(n, 0.002, 0.09) * 0.82
    fizz = band(rng.standard_normal(n), 1800, 9200) * env_ad(n, 0.01, 0.22) * 0.52
    sh = (np.sin(2 * np.pi * 1046.5 * tt) + 0.5 * np.sin(2 * np.pi * 1568.0 * tt)) * env_ad(n, 0.02, 0.25) * 0.22
    return (pop + fizz + sh) * 0.80

def sfx_party_horn(dur=0.85):
    # Gerçekçi yılbaşı parti düdüğü / kaynana dili (FİİÜÜÜT! — parlak neşeli reed/buzz + yukarı kayan tını!)
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 460 + 180 * (1 - np.exp(-tt * 9)) + 22 * np.sin(2 * np.pi * 24 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    # Kamış harmonikleri (sıcak, rahatsız etmeyen neşeli düdük)
    horn = (0.55 * np.sin(ph) + 0.42 * np.sin(2 * ph) + 0.28 * np.sin(3 * ph) + 0.16 * np.sin(4 * ph))
    env = np.minimum(1, tt / 0.03) * np.minimum(1, (dur - tt) / 0.16)
    return band(horn, 320, 3200) * np.maximum(0, env) * 0.42

def sfx_card_pop(freq_base=520, dur=0.35):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = freq_base + 240 * (1 - np.exp(-tt * 18))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * env_ad(n, 0.003, 0.11) * 0.42

def sfx_shimmer(dur=0.95):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 784 * tt) + 0.5 * np.sin(2 * np.pi * 1174.7 * tt)
         + 0.4 * np.sin(2 * np.pi * 1568 * tt) + 0.25 * np.sin(2 * np.pi * 2349 * tt))
    return x * env_ad(n, 0.025, dur * 0.34) * 0.28

def sfx_board_in(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    th = np.sin(2 * np.pi * (120 * np.exp(-tt * 16) + 55) * tt) * env_ad(n, 0.002, 0.12)
    ch = np.sin(2 * np.pi * 659.3 * tt) * env_ad(n, 0.01, 0.18) * 0.32
    return (th * 0.65 + ch) * 0.62

def sfx_balloon_fill(dur=2.80):
    # Gerilerek şişen balon gıcırtı + yükselen tansiyon tınısı
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 180 + 340 * (tt / dur) ** 1.5
    hum = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.26
    air = band(rng.standard_normal(n), 900, 3400) * (0.3 + 0.7 * (tt / dur)) * 0.22
    return (hum + air) * np.sin(np.pi * tt / dur) ** 0.5 * 0.46

def sfx_balloon_pop(dur=0.65):
    # Keskin, tok balon PATLAMASI!
    n = int(dur * SR); tt = np.arange(n) / SR
    snap = band(rng.standard_normal(n), 600, 8500) * env_ad(n, 0.001, 0.032) * 0.95
    sub = np.sin(2 * np.pi * (150 * np.exp(-tt * 20) + 42) * tt) * env_ad(n, 0.001, 0.11) * 0.85
    return (snap + sub) * 0.90

def sfx_cal_flip(dur=0.65):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(6):
        m = int(0.07 * SR)
        fl = band(rng.standard_normal(m), 1100, 5200) * env_ad(m, 0.002, 0.024) * 0.45
        put(out, i * 0.095, fl, 1.0)
    return out

def sfx_tower_crash(dur=1.15):
    # Tahta hedef bloklarının domino gibi devrilip düşmesi!
    n = int(dur * SR); out = np.zeros(n)
    for i, (t0, f0) in enumerate([(0.00, 145), (0.14, 125), (0.29, 108), (0.46, 92)]):
        m = int(0.26 * SR); tt = np.arange(m) / SR
        blk = (np.sin(2 * np.pi * (f0 * np.exp(-tt * 14) + 38) * tt) * 0.75
               + band(rng.standard_normal(m), 500, 3200) * 0.45) * env_ad(m, 0.002, 0.075)
        put(out, t0, blk, 0.65 + i * 0.08)
    return out

def sfx_curious_pop(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 440 + 380 * (1 - np.exp(-tt * 14))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.16) * 0.42

def sfx_win_chime(dur=0.90):
    # Parlak G Majör yılbaşı başarı çanı!
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 784.0 * tt) + 0.6 * np.sin(2 * np.pi * 987.8 * tt)
         + 0.55 * np.sin(2 * np.pi * 1174.7 * tt) + 0.4 * np.sin(2 * np.pi * 1568.0 * tt))
    return x * env_ad(n, 0.004, 0.34) * 0.36

SFX_MAP = {
    'whoosh': sfx_whoosh,
    'bell_spark': sfx_bell_spark,
    'confetti_pop': sfx_confetti_pop,
    'party_horn': sfx_party_horn,
    'card_pop':  lambda d=0.35: sfx_card_pop(520, d),
    'card_pop2': lambda d=0.35: sfx_card_pop(620, d),
    'card_pop3': lambda d=0.42: sfx_card_pop(740, d),
    'shimmer': sfx_shimmer,
    'board_in': sfx_board_in,
    'balloon_fill': sfx_balloon_fill,
    'balloon_pop': sfx_balloon_pop,
    'cal_flip': sfx_cal_flip,
    'tower_crash': sfx_tower_crash,
    'curious_pop': sfx_curious_pop,
    'win_chime': sfx_win_chime,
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

# Gerçek vokal efekt anlarında ekstra ducking: [light chuckle] 36.9..37.5s, [sighs] 40.9..41.7s, [whispers] 53.7..58.9s!
duck[int(36.90 * SR):min(N, int(37.50 * SR))] *= 0.42
duck[int(40.90 * SR):min(N, int(41.75 * SR))] *= 0.30
duck[int(53.70 * SR):min(N, int(58.90 * SR))] *= 0.44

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

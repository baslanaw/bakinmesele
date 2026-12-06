# mix.py — 1973 Stockholm Banka Soygunu & Stockholm Sendromu için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/stockholm-sendromu/audio/mix.py stories/stockholm-sendromu
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(1973)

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

# ---------------- Özgün Enstrümanlar: 1973 İskandinav Gerilim (Pizzicato + 70's Electric Piano + Kontrbas) -> Psikoloji Piyano/Pad
def pizz(freq, dur=0.38):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 14) + 0.18 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 22)
    return band(x, 120, 3800) * env_ad(n, 0.002, dur * 0.28) * 0.42

def epiano(freq, dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    trem = 1.0 + 0.08 * np.sin(2 * np.pi * 4.2 * t)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.25 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.5)
         + 0.12 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 9.0)) * trem
    return band(x, 110, 3200) * env_ad(n, 0.006, dur * 0.48) * 0.34

def bass_pluck(freq, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.32 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 8)
    return band(x, 45, 360) * env_ad(n, 0.004, dur * 0.42) * 0.54

def warm_pad(freq, dur=2.8):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.28 * np.sin(2 * np.pi * freq * 1.5 * t)
         + 0.16 * np.sin(2 * np.pi * freq * 2.0 * t))
    env = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.45)
    return band(x, 90, 1400) * np.maximum(0, env) * 0.18

def rim_click(dur=0.06):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 1400, 4800) * env_ad(n, 0.001, 0.012) * 0.30

def soft_kick(dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 92 * np.exp(-t * 24) + 46
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.09) * 0.48

# A minör / Dorian (İskandinav gerilim & duygusal derinlik)
HZ = {
    'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'B2': 123.5, 'C3': 130.8, 'D3': 146.8, 'E3': 164.8,
    'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'B3': 246.9, 'C4': 261.6, 'D4': 293.7, 'E4': 329.6, 'F4': 349.2,
    'F#4': 370.0, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9, 'C5': 523.3,
}

music = np.zeros(N)
beat = 60.0 / 114.0  # 114 bpm — 70'ler polisiye gerilim nabzı

# Bölüm 1: Hook (0.00..4.50s) — Keskin pizzicato + kontrbas açılışı (Loop başlangıcı!)
hook_notes = ['A3', 'C4', 'E4', 'D4', 'C4', 'B3', 'A3', 'E4']
t = 0.0; k = 0
put(music, 0.0, warm_pad(HZ['A2'], 4.6), 0.30)
while t < 4.48:
    put(music, t, pizz(HZ[hook_notes[k % len(hook_notes)]], 0.36), 0.46)
    if k % 2 == 0: put(music, t, bass_pluck(HZ['A2' if k % 4 == 0 else 'E2'], 0.40), 0.48)
    else:          put(music, t, rim_click(), 0.30)
    t += beat * 0.5; k += 1

# Bölüm 2: 1973 Banka Soygunu & Meydan Kuşatması (4.50..15.15s) — Yürüyen 70'ler gerilim nabzı
mel2 = ['A3', 'E4', 'D4', 'C4', 'B3', 'D4', 'C4', 'A3']
bass2 = ['A2', 'A2', 'F2', 'G2']
bar = 0
while t < 15.15:
    b_nt = bass2[bar % len(bass2)]
    put(music, t, warm_pad(HZ[b_nt], beat * 4.1), 0.24)
    for b in range(4):
        bt = t + b * beat
        if bt >= 15.15: break
        if b in (0, 2): put(music, bt, soft_kick(), 0.40)
        if b in (1, 3): put(music, bt, rim_click(), 0.34)
        put(music, bt, bass_pluck(HZ[b_nt], 0.42), 0.44)
        put(music, bt, pizz(HZ[mel2[(bar * 4 + b) % len(mel2)]], 0.34), 0.36)
        put(music, bt + beat * 0.5, pizz(HZ['E4'], 0.22), 0.18)
    t += beat * 4; bar += 1

# Bölüm 3: Kasa İçi Nezaketler — [whispers] & Sakin Kırılma (15.15..21.35s) — Sıcak elektrik piyano akorları
chords3 = [('F3', 'A3', 'C4', 'E4'), ('D3', 'F3', 'A3', 'C4'), ('A2', 'E3', 'A3', 'C4')]
ci = 0
while t < 21.35:
    ch = chords3[ci % len(chords3)]
    for j, nt in enumerate(ch):
        put(music, t + j * 0.05, epiano(HZ[nt], beat * 3.8), 0.28)
    t += beat * 4; ci += 1

# Bölüm 4: Doruk — Başbakan Telefonu & Savunma (21.35..26.40s) — Yoğunlaşan ritim + yüksek pizzicato
mel4 = ['A4', 'G4', 'E4', 'D4', 'C4', 'D4', 'E4', 'A4']
k = 0
while t < 26.40:
    put(music, t, pizz(HZ[mel4[k % len(mel4)]], 0.32), 0.50)
    if k % 2 == 0:
        put(music, t, soft_kick(), 0.52)
        put(music, t, bass_pluck(HZ['A2' if k % 4 == 0 else 'G2'], 0.38), 0.52)
    else:
        put(music, t, rim_click(), 0.42)
    t += beat * 0.5; k += 1

# Bölüm 5: Psikoloji Stüdyosu — "Bakın, mesele..." (26.40..36.75s) — Analitik sıcak piyano + hafif nabız
chords5 = [('A2', 'C4', 'E4'), ('F2', 'A3', 'C4'), ('G2', 'B3', 'D4'), ('E2', 'G3', 'B3')]
bar = 0
while t < 36.75:
    root, n1, n2 = chords5[bar % len(chords5)]
    put(music, t, warm_pad(HZ[root], beat * 4.2), 0.28)
    put(music, t, epiano(HZ[n1], 1.4), 0.34)
    put(music, t + beat * 1.5, epiano(HZ[n2], 1.2), 0.30)
    put(music, t + beat * 2.0, bass_pluck(HZ[root], 0.44), 0.38)
    put(music, t + beat * 3.0, epiano(HZ[n1], 0.9), 0.26)
    t += beat * 4; bar += 1

# Bölüm 6: Toksik İlişki Aynası & Loop Kapanışı (36.75..DUR) — Derinleşip 47.9s'de açılış A-minör motifine akar!
mel6 = ['E4', 'D4', 'C4', 'B3', 'A3', 'C4', 'D4', 'E4']
bar = 0
while t < 47.70:
    root = ['F2', 'G2', 'A2', 'E2'][bar % 4]
    put(music, t, warm_pad(HZ[root], beat * 4.1), 0.28)
    for b in range(4):
        bt = t + b * beat
        if bt >= 47.70: break
        if b in (0, 2): put(music, bt, soft_kick(), 0.34)
        put(music, bt, epiano(HZ[mel6[(bar * 4 + b) % len(mel6)]], 0.95), 0.30)
    t += beat * 4; bar += 1

k = 0
while t < DUR:
    nt = hook_notes[k % len(hook_notes)]
    put(music, t, pizz(HZ[nt], 0.36), 0.42)
    if k % 2 == 0: put(music, t, bass_pluck(HZ['A2'], 0.38), 0.44)
    t += beat * 0.5; k += 1

# ---------------- Olaya Bağlı Ses Efektleri (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.44):
    n = int(dur * SR); tt = np.arange(n) / SR
    return band(rng.standard_normal(n), 280, 2800) * np.sin(np.pi * tt / dur) ** 1.6 * 0.44

def sfx_hit(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (105 * np.exp(-tt * 16) + 40) * tt) * env_ad(n, 0.002, 0.16)
    snap = band(rng.standard_normal(n), 600, 3200) * env_ad(n, 0.001, 0.025) * 0.45
    return (sub * 0.8 + snap) * 0.72

def sfx_vault_lock(dur=0.85):
    n = int(dur * SR); out = np.zeros(n)
    # Ağır metal kapı kapanma + kilit çarkı tıkırtısı
    m1 = int(0.40 * SR); tt = np.arange(m1) / SR
    slam = np.sin(2 * np.pi * (78 * np.exp(-tt * 14) + 34) * tt) * env_ad(m1, 0.002, 0.18) * 0.85
    clang = (np.sin(2 * np.pi * 420 * tt) + 0.5 * np.sin(2 * np.pi * 685 * tt)) * env_ad(m1, 0.001, 0.09) * 0.38
    put(out, 0.0, slam + clang, 0.90)
    for i in range(3):
        m2 = int(0.08 * SR); t2 = np.arange(m2) / SR
        ck = (np.sin(2 * np.pi * (920 + i * 140) * t2)) * env_ad(m2, 0.001, 0.022)
        put(out, 0.36 + i * 0.12, ck, 0.48)
    return out

def sfx_tick_days(dur=1.55):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(6):
        m = int(0.07 * SR); tt = np.arange(m) / SR
        tk = (np.sin(2 * np.pi * (1100 + i * 90) * tt) + 0.3 * band(rng.standard_normal(m), 1800, 5200)) * env_ad(m, 0.001, 0.018)
        put(out, i * 0.24, tk, 0.42)
    return out

def sfx_siren(dur=2.80):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 620 + 210 * np.sin(2 * np.pi * 1.15 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = np.sin(np.pi * tt / dur) ** 0.8
    return band(s, 350, 1400) * env * 0.16

def sfx_cloth(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    return band(rng.standard_normal(n), 400, 2200) * np.sin(np.pi * tt / dur) ** 1.4 * 0.28

def sfx_phone_ring(dur=0.95):
    n = int(dur * SR); tt = np.arange(n) / SR
    ring = (np.sin(2 * np.pi * 1380 * tt) + 0.6 * np.sin(2 * np.pi * 1840 * tt)) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * tt))
    env = np.minimum(1, tt / 0.02) * np.minimum(1, (dur - tt) / 0.10)
    return ring * np.maximum(0, env) * 0.26

def sfx_pop_card(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 340 + 520 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.09) * 0.48

def sfx_shimmer(dur=0.90):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 880 * tt) + 0.5 * np.sin(2 * np.pi * 1318.5 * tt) + 0.35 * np.sin(2 * np.pi * 1760 * tt))
    return x * env_ad(n, 0.04, dur * 0.36) * 0.24

SFX_MAP = {
    'whoosh': sfx_whoosh, 'hit': sfx_hit, 'vault_lock': sfx_vault_lock,
    'tick_days': sfx_tick_days, 'siren': sfx_siren, 'cloth': sfx_cloth,
    'phone_ring': sfx_phone_ring, 'pop_card': sfx_pop_card, 'shimmer': sfx_shimmer,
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

# Vokal efekt anlarında ekstra ducking: [whispers] 15.15..17.90s, [gasps] 20.80..21.65s, [sighs] 26.40..27.55s!
duck[int(15.15 * SR):int(17.90 * SR)] *= 0.40
duck[int(20.80 * SR):int(21.65 * SR)] *= 0.35
duck[int(26.40 * SR):int(27.55 * SR)] *= 0.42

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

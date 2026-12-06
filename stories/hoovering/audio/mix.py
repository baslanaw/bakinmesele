# mix.py — Hoovering (Geri Vakumlama) için özgün F-minör modern psikoloji-gerilim müziği, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/hoovering/audio/mix.py stories/hoovering
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(20261204)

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

# ---------------- Özgün Enstrümanlar (F minör, 104 BPM): Elektrik Piyano (Rhodes) + Ahşap Marimba + Sub Synth + Yumuşak Rimshot + Atmosferik Pad
def rhodes(freq, dur=1.45):
    n = int(dur * SR); t = np.arange(n) / SR
    trem = 1.0 + 0.08 * np.sin(2 * np.pi * 4.4 * t)
    x = (np.sin(2 * np.pi * freq * t)
         + 0.36 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.5)
         + 0.16 * np.sin(6 * np.pi * freq * t) * np.exp(-t * 14.0)
         + 0.08 * np.sin(14 * np.pi * freq * t) * np.exp(-t * 32.0)) * trem
    return band(x, 120, 4400) * env_ad(n, 0.005, dur * 0.44) * 0.34

def marimba(freq, dur=0.34):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.28 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 28.0))
    hit = band(rng.standard_normal(n), 800, 2600) * env_ad(n, 0.001, 0.009) * 0.12
    return band(x, 160, 4200) * env_ad(n, 0.002, dur * 0.24) * 0.40 + hit

def sub_bass(freq, dur=0.82):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.28 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.0)
    return band(x, 38, 280) * env_ad(n, 0.014, dur * 0.48) * 0.50

def rimshot(dur=0.065):
    n = int(dur * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 68)
    snap = band(rng.standard_normal(n), 1400, 5200) * env_ad(n, 0.001, 0.014)
    return (tone * 0.45 + snap * 0.55) * 0.28

def soft_kick(dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 52 + 74 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.075) * 0.46

def warm_pad(freqs, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        vib = 1.0 + 0.002 * np.sin(2 * np.pi * 4.2 * t)
        x += np.sin(2 * np.pi * f * vib * t) + 0.22 * np.sin(4 * np.pi * f * t) * 0.35
    x /= max(1, len(freqs))
    env = np.minimum(1, t / 0.38) * np.minimum(1, (dur - t) / 0.52)
    return band(x, 140, 1750) * np.maximum(0, env) * 0.25

HZ = {
    'C2': 65.4, 'Db2': 69.3, 'Eb2': 77.8, 'F2': 87.3, 'G2': 98.0, 'Ab2': 103.8, 'Bb2': 116.5,
    'C3': 130.8, 'Db3': 138.6, 'Eb3': 155.6, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'Ab3': 207.7, 'Bb3': 233.1,
    'C4': 261.6, 'Db4': 277.2, 'Eb4': 311.1, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'Ab4': 415.3, 'Bb4': 466.2,
    'C5': 523.3, 'Db5': 554.4, 'Eb5': 622.3, 'F5': 698.5,
}

music = np.zeros(N)
beat = 60.0 / 104.0  # 104 BPM (0.5769s/beat) — hipnotik, psikolojik gerilim + duygusal merak

# Bölüm 1: Hook — Gece Gelen Mesaj (0.00..2.75s): F minör Rhodes akoru + gizemli marimba sorusu
put(music, 0.0, warm_pad([HZ['F3'], HZ['Ab3'], HZ['C4']], 2.95), 0.32)
put(music, 0.0, rhodes(HZ['F4'], 1.5), 0.36)
put(music, 0.0, rhodes(HZ['Ab4'], 1.5), 0.26)
put(music, 0.0, sub_bass(HZ['F2'], 1.2), 0.42)
for idx, note in enumerate(['F4', 'Ab4', 'C5', 'Bb4', 'Ab4', 'G4']):
    put(music, idx * beat * 0.5, marimba(HZ[note], 0.32), 0.34)

# Bölüm 2: Kafe Terası & 3 Mesaj Balonu (2.75..11.80s): Canlanan ritmik yürüyüş (Fm -> Eb -> Db -> C7)
prog2 = [
    ('F2',  ['F3', 'Ab3', 'C4'],   ['F4', 'C5', 'Ab4', 'G4']),
    ('Eb2', ['Eb3', 'G3', 'Bb3'],  ['Eb4', 'Bb4', 'G4', 'F4']),
    ('Db2', ['Db3', 'F3', 'Ab3'],  ['Db4', 'Ab4', 'F4', 'Eb4']),
    ('C2',  ['C3', 'E3', 'G3'],    ['C4', 'G4', 'E4', 'Bb4']),
]
t = 2.75; bar = 0
while t < 11.75:
    b_note, ch, arp = prog2[bar % len(prog2)]
    put(music, t, sub_bass(HZ[b_note], beat * 1.8), 0.42)
    put(music, t, warm_pad([HZ[n] for n in ch], beat * 3.8), 0.20)
    for step in range(8):
        ts = t + step * beat * 0.5
        if ts >= 11.75: break
        put(music, ts, marimba(HZ[arp[step % 4]], 0.30), 0.34 if step % 2 == 0 else 0.22)
        if step in (0, 4): put(music, ts, soft_kick(), 0.38)
        if step in (2, 6): put(music, ts, rimshot(), 0.28)
        if step == 0: put(music, ts, rhodes(HZ[arp[0]], 1.1), 0.24)
    t += beat * 4; bar += 1

# Bölüm 3: Hoovering & Süpürge Metaforu (11.80..17.45s): Çekim gücü yüksek ritmik gerilim (Fm -> Db -> Bbm -> C7)
prog3 = [
    ('F2',  ['F3', 'Ab3', 'C4'],   ['F4', 'Ab4', 'C5', 'Ab4']),
    ('Db2', ['Db3', 'F3', 'Ab3'],  ['Db4', 'F4', 'Ab4', 'F4']),
    ('Bb2', ['Bb2', 'Db3', 'F3'],  ['Bb3', 'Db4', 'F4', 'Db4']),
    ('C2',  ['C3', 'E3', 'G3'],    ['C4', 'E4', 'G4', 'Bb4']),
]
t = 11.80; bar = 0
while t < 17.40:
    b_note, ch, arp = prog3[bar % len(prog3)]
    put(music, t, sub_bass(HZ[b_note], beat * 1.7), 0.48)
    put(music, t, warm_pad([HZ[n] for n in ch], beat * 3.5), 0.26)
    for step in range(8):
        ts = t + step * beat * 0.5
        if ts >= 17.40: break
        put(music, ts, marimba(HZ[arp[step % 4]], 0.28), 0.38)
        if step in (0, 3, 4): put(music, ts, soft_kick(), 0.40)
        if step in (2, 6): put(music, ts, rimshot(), 0.32)
    t += beat * 4; bar += 1

# Bölüm 4: [whispers] "Bakın, mesele..." (17.45..23.40s): Fısıltıda davullar çekilir, derin nabız + minimalist Rhodes
t = 17.45; k = 0
while t < 23.35:
    bn = 'F2' if (k // 4) % 2 == 0 else 'Db2'
    if k % 4 == 0:
        put(music, t, sub_bass(HZ[bn], 1.4), 0.34)
        put(music, t, warm_pad([HZ['F3'], HZ['C4'], HZ['Ab3']], 2.3), 0.18)
    if k % 2 == 0:
        put(music, t, rhodes(HZ['C5' if k % 4 == 0 else 'Ab4'], 1.0), 0.20)
    t += beat; k += 1

# Bölüm 5: Doruk — Kumar Makinesi & Kontrol Ona Geçer (23.40..33.10s)
# Not: 27.80..29.05s [sighs] iç çekme penceresinde ritim nefes açar!
t = 23.40; bar = 0
while t < 33.10:
    b_note, ch, arp = prog3[bar % len(prog3)]
    if not (27.75 <= t <= 28.95):
        put(music, t, sub_bass(HZ[b_note], beat * 1.8), 0.54)
        put(music, t, warm_pad([HZ[n] for n in ch], beat * 3.6), 0.32)
    for step in range(8):
        ts = t + step * beat * 0.5
        if ts >= 33.10: break
        in_sigh = (27.75 <= ts <= 29.02)
        if not in_sigh:
            put(music, ts, marimba(HZ[arp[step % 4]], 0.28), 0.44)
            if step in (0, 4): put(music, ts, soft_kick(), 0.46)
            if step in (2, 6): put(music, ts, rimshot(), 0.36)
            if step == 0: put(music, ts, rhodes(HZ[arp[2]], 1.2), 0.30)
        else:
            if step % 4 == 0:
                put(music, ts, rhodes(HZ['F4'], 0.9), 0.14)
    t += beat * 4; bar += 1

# Bölüm 6: Kusursuz Loop Kapanışı (33.10..35.00s): C7 -> Fm'e doğrudan başa bağlanan çözülüm (ani kesme yok!)
put(music, 33.10, warm_pad([HZ['C3'], HZ['G3'], HZ['Bb3']], 1.90), 0.28)
put(music, 33.10, sub_bass(HZ['C2'], 1.40), 0.38)
put(music, 33.25, rhodes(HZ['G4'], 1.45), 0.26)
put(music, 34.15, rhodes(HZ['C5'], 0.85), 0.22)

# Loop sonu-başı 40 ms klik önleme yumuşak eğrisi (sessizlik yaratmadan)
fade_n = int(0.03 * SR)
music[:fade_n] *= np.linspace(0.65, 1.0, fade_n)
music[-fade_n:] *= np.linspace(1.0, 0.65, fade_n)

# ---------------- Olaya Bağlı Özgün Ses Efektleri (CUES)
sfx = np.zeros(N)

def sfx_ping(dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 1046.5 * t) * env_ad(n, 0.004, 0.14)
    b_i = int(0.095 * SR)
    b = np.zeros(n)
    tb = np.arange(n - b_i) / SR
    b[b_i:] = np.sin(2 * np.pi * 1396.9 * tb) * env_ad(n - b_i, 0.004, 0.18)
    return (a + b) * 0.42

def sfx_vibrate(dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    buzz = np.sin(2 * np.pi * 155 * t) * (0.65 + 0.35 * np.sin(2 * np.pi * 24 * t))
    env = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.04)
    return band(buzz, 90, 620) * np.maximum(0, env) * 0.34

def sfx_whoosh(dur=0.52):
    n = int(dur * SR); t = np.arange(n) / SR
    wn = band(rng.standard_normal(n), 240, 2600)
    env = np.sin(np.pi * t / dur) ** 1.6
    return wn * env * 0.42

def sfx_pop(dur=0.28):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 420 + 680 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, 0.065) * 0.42

def sfx_alert(dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for st, fr in [(0.0, 880.0), (0.14, 1108.7)]:
        i = int(st * SR); ln = min(n - i, int(0.16 * SR))
        tt = np.arange(ln) / SR
        out[i:i+ln] += np.sin(2 * np.pi * fr * tt) * env_ad(ln, 0.004, 0.06) * 0.40
    return out

def sfx_vacuum(dur=2.75):
    n = int(dur * SR); t = np.arange(n) / SR
    # Yumuşak motor uğultusu + hava emişi (anlatımı bastırmaz!)
    f_hum = 135 + 45 * np.minimum(1, t / 0.45)
    hum = (np.sin(2 * np.pi * np.cumsum(f_hum) / SR) * 0.35
           + np.sin(2 * np.pi * np.cumsum(f_hum * 2.0) / SR) * 0.16)
    air = band(rng.standard_normal(n), 420, 2200) * 0.40
    env = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.35)
    return (hum + air) * np.maximum(0, env) * 0.26

def sfx_cross(dur=0.38):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for st in (0.0, 0.14):
        i = int(st * SR); ln = min(n - i, int(0.14 * SR))
        wn = band(rng.standard_normal(ln), 600, 3400) * env_ad(ln, 0.003, 0.04)
        out[i:i+ln] += wn * 0.44
    return out

def sfx_tick(dur=2.20):
    n = int(dur * SR); out = np.zeros(n)
    t_cur = 0.0; k = 0
    while t_cur < dur - 0.08:
        i = int(t_cur * SR); ln = min(n - i, int(0.05 * SR))
        tt = np.arange(ln) / SR
        fr = 950 + k * 42
        out[i:i+ln] += np.sin(2 * np.pi * fr * tt) * env_ad(ln, 0.001, 0.012) * 0.26
        t_cur += max(0.09, 0.22 - k * 0.012); k += 1
    return out

def sfx_spin(dur=2.85):
    n = int(dur * SR); out = np.zeros(n)
    t_cur = 0.0; k = 0
    while t_cur < dur - 0.10:
        i = int(t_cur * SR); ln = min(n - i, int(0.04 * SR))
        tt = np.arange(ln) / SR
        out[i:i+ln] += np.sin(2 * np.pi * (680 + (k % 3) * 140) * tt) * env_ad(ln, 0.001, 0.010) * 0.24
        t_cur += 0.08 + 0.004 * k; k += 1
    return out

def sfx_chime(dur=0.36):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1174.7 * t) + 0.35 * np.sin(2 * np.pi * 1760 * t)) * env_ad(n, 0.003, 0.14) * 0.38

def sfx_freeze(dur=0.36):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2093.0 * t) + 0.4 * np.sin(2 * np.pi * 2637.0 * t)) * env_ad(n, 0.002, 0.11) * 0.30

def sfx_send(dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 320 + 1150 * (t / dur)
    sw = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur)
    wn = band(rng.standard_normal(n), 500, 3200) * np.sin(np.pi * t / dur)
    return (sw * 0.28 + wn * 0.25) * 0.65

def sfx_lock(dur=0.68):
    n = int(dur * SR); t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (95 * np.exp(-t * 14) + 46) * t) * env_ad(n, 0.003, 0.16)
    clack = band(rng.standard_normal(n), 1200, 4800) * env_ad(n, 0.001, 0.025)
    return (thud * 0.52 + clack * 0.42) * 0.72

SFX_MAP = {
    'ping': sfx_ping, 'vibrate': sfx_vibrate, 'whoosh': sfx_whoosh,
    'pop': sfx_pop, 'alert': sfx_alert, 'vacuum': sfx_vacuum,
    'cross': sfx_cross, 'tick': sfx_tick, 'spin': sfx_spin,
    'chime': sfx_chime, 'freeze': sfx_freeze, 'send': sfx_send, 'lock': sfx_lock,
}
for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.45)), 1.0)

# ---------------- Anlatım Yükleme, Otomatik Ducking & -14 LUFS Loudnorm (§6.3)
voice_raw = load(story / 'voice' / 'voice.wav')
voice = np.zeros(N, dtype=np.float32)
ln = min(N, len(voice_raw))
voice[:ln] = voice_raw[:ln]

# Ses zarfıyla yumuşak otomatik ducking (anlatım konuşurken müzik %48 kısılır!)
win = int(0.18 * SR)
v_env = np.convolve(np.abs(voice), np.ones(win) / win, mode='same')
v_act = np.clip(v_env / 0.045, 0, 1)
duck = 1.0 - 0.50 * v_act

# Seviye sırası: anlatım > efekt > müzik
def norm_rms(x, target):
    r = np.sqrt(np.mean(x ** 2)) + 1e-9
    return x * (target / r)

v_n = norm_rms(voice, 0.165)
m_n = norm_rms(music, 0.048) * duck
s_n = norm_rms(sfx, 0.062)

save(story / 'audio' / 'music.wav', m_n)
save(story / 'audio' / 'sfx.wav', s_n)

raw_mix = story / 'audio' / '_raw_mix.wav'
final_mix = story / 'audio' / 'mix.wav'
save(raw_mix, v_n + m_n + s_n)

# Final loudnorm (-14 LUFS, TP -2.3)
subprocess.run([
    'ffmpeg', '-v', 'error', '-y', '-i', str(raw_mix),
    '-af', 'loudnorm=I=-14:TP=-2.3:LRA=9',
    '-ar', str(SR), '-ac', '2', str(final_mix)
], check=True)
raw_mix.unlink(missing_ok=True)
print(f'OK mix.wav ({DUR:.2f}s, {len(CUES)} cues)')

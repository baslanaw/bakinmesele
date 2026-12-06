# mix.py — 2014 Virginia Üniversitesi Elektrik Şoku Deneyi için özgün modern psikoloji/elektronik müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Çalıştırma: .venv/bin/python stories/elektrik-soku-deneyi/audio/mix.py stories/elektrik-soku-deneyi
import sys, json, subprocess, pathlib
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1])
cues_data = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = cues_data['DUR']
CUES = cues_data['cues']
N = int(round(DUR * SR))
rng = np.random.default_rng(20140704)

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

# ---------------- Özgün Enstrümanlar: Modern Psikoloji Lab (Electric Rhodes + Marimba/Kalimba + Sub-Pulse + Rim Click + Glass Pad)
def rhodes(freq, dur=0.95):
    n = int(dur * SR); t = np.arange(n) / SR
    trem = 1.0 + 0.08 * np.sin(2 * np.pi * 4.2 * t)
    tine = np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 16.0) * 0.24
    x = (np.sin(2 * np.pi * freq * t) + 0.26 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.5) + tine) * trem
    return band(x, 120, 3600) * env_ad(n, 0.004, dur * 0.45) * 0.36

def marimba(freq, dur=0.34):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.34 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 28.0))
    return band(x, 160, 4800) * env_ad(n, 0.002, dur * 0.24) * 0.42

def sub_pulse(freq, dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 6.0)
    return band(x, 42, 260) * env_ad(n, 0.008, dur * 0.42) * 0.50

def warm_pad(freqs, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        x += np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * f * 1.003 * t)
    x /= max(1, len(freqs))
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.55)
    return band(x, 120, 1400) * np.maximum(0, env) * 0.26

def rim_click(dur=0.055):
    n = int(dur * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 1150 * t) * np.exp(-t * 85)
    snap = band(rng.standard_normal(n), 2400, 7200) * env_ad(n, 0.001, 0.010)
    return (body * 0.35 + snap * 0.65) * 0.28

def soft_kick(dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 54 + 92 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.003, 0.075) * 0.52

HZ = {
    'E2': 82.4, 'F2': 87.3, 'G2': 98.0, 'A2': 110.0, 'B2': 123.5,
    'C3': 130.8, 'D3': 146.8, 'E3': 164.8, 'F3': 174.6, 'G3': 196.0, 'A3': 220.0, 'B3': 246.9,
    'C4': 261.6, 'D4': 293.7, 'E4': 329.6, 'F4': 349.2, 'G4': 392.0, 'G#4': 415.3, 'A4': 440.0, 'B4': 493.9,
    'C5': 523.3, 'D5': 587.3, 'E5': 659.3, 'F5': 698.5, 'G5': 784.0,
}

music = np.zeros(N)
beat = 60.0 / 116.0  # 116 BPM (0.517s/beat) — modern, diri psikoloji temposu

# Bölüm 1: Hook (0.00..3.66s) — Dikkat çekici Am elektrik piyano + marimba nabzı
hook_seq = ['A4', 'E5', 'C5', 'B4', 'A4', 'G4', 'E4', 'A4']
put(music, 0.0, warm_pad([HZ['A3'], HZ['C4'], HZ['E4']], 3.80), 0.34)
t = 0.0; k = 0
while t < 3.62:
    put(music, t, marimba(HZ[hook_seq[k % len(hook_seq)]], 0.30), 0.48)
    if k % 2 == 0:
        put(music, t, soft_kick(), 0.44)
        put(music, t, sub_pulse(HZ['A2' if k % 4 == 0 else 'E2'], 0.48), 0.38)
    else:
        put(music, t, rim_click(), 0.32)
    t += beat * 0.5; k += 1

# Bölüm 2: 2014 Virginia Lab & Ön Test (3.66..13.20s) — Meraklı marimba + sıcak Rhodes armonisi
prog2 = [
    ('A2', ['A3', 'C4', 'E4'], ['A4', 'C5', 'E5', 'C5']),
    ('F2', ['F3', 'A3', 'C4'], ['F4', 'A4', 'C5', 'A4']),
    ('D3', ['D3', 'F3', 'A3'], ['D4', 'F4', 'A4', 'G4']),
    ('E2', ['E3', 'G#4', 'B3'], ['E4', 'G#4', 'B4', 'A4']),
]
bar = 0
while t < 13.18:
    bn, ch, arp = prog2[bar % len(prog2)]
    put(music, t, sub_pulse(HZ[bn], beat * 1.9), 0.36)
    for f in ch:
        put(music, t, rhodes(HZ[f], beat * 1.85), 0.24)
    for j, note in enumerate(arp):
        tt = t + j * beat * 0.5
        if tt < 13.18:
            put(music, tt, marimba(HZ[note], 0.28), 0.36 + (0.08 if j == 0 else 0))
            if j % 2 == 1:
                put(music, tt, rim_click(), 0.26)
    t += beat * 2.0; bar += 1

# Bölüm 3: 15 Dakika Boş Oda (13.20..20.08s) — Seyreltilmiş, sessizlik gerilimi veren minimal nabız!
sparse_notes = ['A4', 'E4', 'C5', 'E4', 'G4', 'E4', 'F4', 'E4']
k3 = 0
while t < 19.95:
    if k3 % 4 == 0:
        put(music, t, warm_pad([HZ['A3'], HZ['E4']], beat * 3.8), 0.22)
        put(music, t, sub_pulse(HZ['A2'], 0.72), 0.30)
    put(music, t, marimba(HZ[sparse_notes[k3 % len(sparse_notes)]], 0.24), 0.28)
    # 18.4..18.9s [pause] sırasında ritmi yumuşat!
    if not (18.35 <= t <= 18.95) and k3 % 2 == 1:
        put(music, t, rim_click(), 0.20)
    t += beat * 0.75; k3 += 1

# Bölüm 4: %67 / %25 İstatistik -> 190 Kez Doruğu! (20.08..28.95s) — Güçlü yükselen ritim & doruk!
t = max(t, 20.08)
prog4 = [
    ('A2', ['A4', 'C5', 'E5', 'A4', 'G4', 'E4']),
    ('G2', ['G4', 'B4', 'D5', 'B4', 'A4', 'G4']),
    ('F2', ['F4', 'A4', 'C5', 'E5', 'C5', 'A4']),
    ('E2', ['E4', 'G#4', 'B4', 'E5', 'D5', 'B4']),
]
bar4 = 0
while t < 28.25:
    bn, seq = prog4[bar4 % len(prog4)]
    drive = np.clip((t - 20.08) / 7.2, 0, 1)
    put(music, t, sub_pulse(HZ[bn], beat * 1.4), 0.42 + 0.16 * drive)
    for j, note in enumerate(seq):
        tt = t + j * (beat * 0.333)
        if tt < 28.25:
            put(music, tt, marimba(HZ[note], 0.26), 0.38 + 0.16 * drive)
            if j % 2 == 0:
                put(music, tt, soft_kick(), 0.34 + 0.20 * drive)
            else:
                put(music, tt, rim_click(), 0.28 + 0.12 * drive)
    t += beat * 2.0; bar4 += 1

# Bölüm 5: "Bakın, mesele..." Fısıltı & Zihin Mekanizması (29.00..36.85s) — Havadar, odaklanmış zihin atmosferi!
t = 29.02
pad5 = [([HZ['A3'], HZ['C4'], HZ['E4']], 2.4), ([HZ['F3'], HZ['A3'], HZ['C4']], 2.4),
        ([HZ['D3'], HZ['F3'], HZ['A3']], 1.9), ([HZ['E3'], HZ['G#4'], HZ['B3']], 1.4)]
for freqs, d_seg in pad5:
    put(music, t, warm_pad(freqs, d_seg), 0.28)
    # Nazik Rhodes damlaları
    put(music, t + 0.12, rhodes(freqs[-1] * 2.0, 1.10), 0.20)
    if d_seg > 2.0:
        put(music, t + 1.15, marimba(freqs[1] * 2.0, 0.40), 0.24)
    t += d_seg

# Bölüm 6: Modern Asansör & Günlük Hayat (36.95..41.70s) — Modern canlı groove!
t = 36.98
prog6 = [('F2', ['F4', 'A4', 'C5', 'E5']), ('G2', ['G4', 'B4', 'D5', 'B4']), ('A2', ['A4', 'C5', 'E5', 'C5'])]
bar6 = 0
while t < 41.65:
    bn, arp = prog6[bar6 % len(prog6)]
    put(music, t, sub_pulse(HZ[bn], beat * 1.5), 0.36)
    put(music, t, rhodes(HZ[arp[0]], 0.90), 0.26)
    for j, note in enumerate(arp):
        tt = t + j * beat * 0.5
        if tt < 41.65:
            put(music, tt, marimba(HZ[note], 0.26), 0.36)
            if j % 2 == 0: put(music, tt, soft_kick(), 0.34)
            else: put(music, tt, rim_click(), 0.26)
    t += beat * 2.0; bar6 += 1

# Bölüm 7: Soru & Kusursuz Loop Çıkışı (41.70..DUR) — A minör başlangıç nabzına pürüzsüz akan kapanış!
t = 41.70
put(music, t, warm_pad([HZ['F3'], HZ['A3'], HZ['C4']], 2.75), 0.26)
put(music, t + 2.70, warm_pad([HZ['E3'], HZ['G#4'], HZ['B3'], HZ['E4']], max(0.8, DUR - (t + 2.70))), 0.32)
loop_arp = ['C5', 'A4', 'E4', 'A4', 'B4', 'G#4', 'E4', 'G#4', 'B4', 'E5', 'D5', 'B4']
k7 = 0
while t < DUR - 0.12:
    put(music, t, marimba(HZ[loop_arp[k7 % len(loop_arp)]], 0.28), 0.38)
    if k7 % 2 == 0:
        put(music, t, soft_kick(), 0.36)
    else:
        put(music, t, rim_click(), 0.24)
    t += beat * 0.5; k7 += 1

# Son 0.04s'de loop çakışmasını yumuşat
fade_n = int(0.03 * SR)
music[-fade_n:] *= np.linspace(1.0, 0.35, fade_n)

# ---------------- OLAYA BAĞLI SES EFEKTLERİ (SFX)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.sin(np.pi * tt / dur) ** 1.7
    noise = rng.standard_normal(n)
    x = band(noise, 320, 2600) * env * 0.52
    sw = np.sin(2 * np.pi * np.cumsum(260 + 620 * np.sin(np.pi * tt / dur)) / SR) * env * 0.12
    return x + sw

def sfx_zap(dur=0.52):
    n = int(dur * SR); tt = np.arange(n) / SR
    buzz = (np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.45 + np.sin(2 * np.pi * 240 * tt) * 0.35)
    crackle = band(rng.standard_normal(n), 1800, 9500) * (0.4 + 0.6 * (rng.random(n) > 0.72))
    env = env_ad(n, 0.002, dur * 0.26)
    return (band(buzz, 110, 4200) * 0.45 + crackle * 0.75) * env * 0.68

def sfx_footsteps(dur=2.0):
    n = int(dur * SR); out = np.zeros(n)
    step = 0.38
    k = 0
    while k * step < dur - 0.15:
        m = int(0.08 * SR); tt = np.arange(m) / SR
        th = np.sin(2 * np.pi * (145 - 65 * tt / 0.08) * tt) * env_ad(m, 0.002, 0.022)
        cl = band(rng.standard_normal(m), 900, 3200) * env_ad(m, 0.001, 0.015)
        put(out, k * step, (th * 0.55 + cl * 0.45) * 0.34)
        k += 1
    return out

def sfx_money_pop(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    pop = np.sin(2 * np.pi * (480 + 420 * (1 - np.exp(-tt * 22))) * tt) * env_ad(n, 0.002, 0.10)
    crisp = band(rng.standard_normal(n), 2200, 7500) * env_ad(n, 0.001, 0.04) * 0.32
    return (pop * 0.55 + crisp) * 0.58

def sfx_reject_x(dur=0.46):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 280 - 110 * (tt / dur)
    x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * 1.48 * np.cumsum(f) / SR))
    return band(x, 90, 1800) * env_ad(n, 0.003, 0.14) * 0.54

def sfx_vanish(dur=0.36):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 760 * np.exp(-tt * 7.5) + 180
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.09)
    air = band(rng.standard_normal(n), 1200, 5000) * env_ad(n, 0.002, 0.06) * 0.25
    return (pop * 0.52 + air) * 0.54

def sfx_clock_tick(dur=2.40):
    n = int(dur * SR); out = np.zeros(n)
    step = 0.28
    k = 0
    while k * step < dur - 0.1:
        m = int(0.05 * SR); tt = np.arange(m) / SR
        freq = 2200 if k % 2 == 0 else 1750
        tk = (np.sin(2 * np.pi * freq * tt) * 0.5 + band(rng.standard_normal(m), 2600, 6800) * 0.5) * env_ad(m, 0.001, 0.010)
        put(out, k * step, tk * 0.34)
        k += 1
    return out

def sfx_button_pulse(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (88 - 22 * tt / dur) * tt) * env_ad(n, 0.005, 0.24)
    ping = np.sin(2 * np.pi * 660 * tt) * env_ad(n, 0.003, 0.14) * 0.32
    return (sub * 0.72 + ping) * 0.62

def sfx_chart_rise(dur=0.70):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 330 + 520 * (tt / dur) ** 1.3
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * env_ad(n, 0.015, dur * 0.36) * 0.38

def sfx_rapid_zaps(dur=2.40):
    n = int(dur * SR); out = np.zeros(n)
    t_cur = 0.0; k = 0
    while t_cur < dur - 0.15:
        step = max(0.075, 0.22 - 0.011 * k)
        m = int(0.08 * SR); tt = np.arange(m) / SR
        click = np.sin(2 * np.pi * (950 + k * 22) * tt) * env_ad(m, 0.001, 0.014) * 0.42
        spark = band(rng.standard_normal(m), 2200, 9000) * env_ad(m, 0.001, 0.022) * 0.38
        put(out, t_cur, (click + spark) * (0.45 + 0.03 * min(k, 14)))
        t_cur += step; k += 1
    return out

def sfx_boom_zap(dur=0.85):
    n = int(dur * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(98 * np.exp(-tt * 6) + 38) / SR) * env_ad(n, 0.003, 0.26)
    z = sfx_zap(min(dur, 0.55))
    out = boom * 0.78
    out[:len(z)] += z * 0.72
    return out

def sfx_shimmer(dur=1.10):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 880 * tt) + 0.45 * np.sin(2 * np.pi * 1318.5 * tt) + 0.30 * np.sin(2 * np.pi * 1760 * tt)
    return x * env_ad(n, 0.04, dur * 0.36) * 0.22

def sfx_alarm_zap(dur=0.72):
    n = int(dur * SR); tt = np.arange(n) / SR
    p1 = np.sin(2 * np.pi * 780 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * tt)) * env_ad(n, 0.008, 0.24) * 0.34
    z = sfx_zap(0.38)
    out = p1
    out[:len(z)] += z * 0.52
    return out

def sfx_elev_ding(dur=0.68):
    n = int(dur * SR); out = np.zeros(n)
    for dt, f in [(0.0, 1046.5), (0.19, 1318.5)]:
        m = int(0.45 * SR); tt = np.arange(m) / SR
        bell = (np.sin(2 * np.pi * f * tt) + 0.32 * np.sin(2 * np.pi * f * 2.0 * tt) * np.exp(-tt * 8)) * env_ad(m, 0.002, 0.16)
        put(out, dt, bell * 0.42)
    return out

def sfx_phone_clicks(dur=0.60):
    n = int(dur * SR); out = np.zeros(n)
    for dt, f in [(0.0, 1480), (0.11, 1660), (0.21, 1840)]:
        m = int(0.06 * SR); tt = np.arange(m) / SR
        c = (np.sin(2 * np.pi * f * tt) * 0.6 + band(rng.standard_normal(m), 3000, 8000) * 0.4) * env_ad(m, 0.001, 0.012)
        put(out, dt, c * 0.44)
    return out

def sfx_curious_pop(dur=0.50):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 440 + 340 * (1 - np.exp(-tt * 14))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.004, 0.15) * 0.42

SFX_MAP = {
    'whoosh': sfx_whoosh, 'zap': sfx_zap, 'footsteps': sfx_footsteps,
    'money_pop': sfx_money_pop, 'reject_x': sfx_reject_x, 'vanish': sfx_vanish,
    'clock_tick': sfx_clock_tick, 'button_pulse': sfx_button_pulse,
    'chart_rise': sfx_chart_rise, 'rapid_zaps': sfx_rapid_zaps, 'boom_zap': sfx_boom_zap,
    'shimmer': sfx_shimmer, 'alarm_zap': sfx_alarm_zap, 'elev_ding': sfx_elev_ding,
    'phone_clicks': sfx_phone_clicks, 'curious_pop': sfx_curious_pop,
}

for c in CUES:
    fn = SFX_MAP.get(c['type'])
    if fn:
        put(sfx, c['t'], fn(c.get('dur', 0.5)), 0.78)

# ---------------- Anlatım + Ducking + Vokal Efekt Koruması + Loudnorm (-14 LUFS)
voice = load(story / 'voice' / 'voice.wav')
v = np.zeros(N, dtype=np.float32)
v[:min(N, len(voice))] = voice[:min(N, len(voice))]

win = int(0.08 * SR)
env_v = np.convolve(np.abs(v), np.ones(win) / win, mode='same')
active = np.clip(env_v / (np.percentile(env_v, 85) + 1e-6), 0, 1)
duck = 1.0 - 0.56 * active

# Vokal efekt anlarında ekstra ducking: [gasps], [chuckles], [whispers], [sighs] tertemiz duyulsun!
for a, b, factor in [
    (24.72, 25.24, 0.32),  # [gasps]
    (28.28, 28.98, 0.30),  # [chuckles]
    (29.00, 32.78, 0.42),  # [whispers]
    (36.06, 36.92, 0.30),  # [sighs]
]:
    duck[int(a * SR):min(N, int(b * SR))] *= factor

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

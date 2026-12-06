# mix.py — Psikolojik Yansıtma (Projection) için özgün müzik, olaya bağlı SFX ve ducking miksi (MASTER-KURALLAR §6)
# Özgün müzik dili: C minör / Eb majör modern psikoloji atmosferi (sıcak elektrik piyano + vibraphone + derin nabızlı bas + kristal ayna armonikleri)
# Çalıştırma: .venv/bin/python stories/psikolojik-yansitma/audio/mix.py stories/psikolojik-yansitma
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
rng = np.random.default_rng(18941997)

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

# ---------------- Özgün Enstrümanlar (Sıcak Rhodes E-Piano, Vibraphone, Pulse Bas, Ayna Pad, Yumuşak Rim)
def epiano(freq, dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    tine = 0.24 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 16)
    body = np.sin(2 * np.pi * freq * t) + 0.34 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.5)
    trem = 0.88 + 0.12 * np.sin(2 * np.pi * 4.6 * t)
    return band((body + tine) * trem, 120, 3600) * env_ad(n, 0.004, dur * 0.48) * 0.36

def vibe(freq, dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.28 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 18)
    trem = 0.90 + 0.10 * np.sin(2 * np.pi * 6.0 * t)
    return band(x * trem, 220, 4800) * env_ad(n, 0.002, dur * 0.34) * 0.34

def pulse_bass(freq, dur=0.60):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 7.0)
    return band(x, 45, 380) * env_ad(n, 0.006, dur * 0.36) * 0.48

def glass_pad(freq, dur=2.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * freq * t)
         + 0.42 * np.sin(2 * np.pi * freq * 1.5 * t)
         + 0.22 * np.sin(2 * np.pi * freq * 2.0 * t))
    env = np.minimum(1, t / 0.38) * np.minimum(1, (dur - t) / 0.55)
    return band(x, 160, 2200) * np.maximum(0, env) * 0.20

def soft_rim(dur=0.045):
    n = int(dur * SR)
    return band(rng.standard_normal(n), 1800, 5600) * env_ad(n, 0.001, 0.011) * 0.20

HZ = {
    'C2': 65.4, 'D2': 73.4, 'Eb2': 77.8, 'F2': 87.3, 'G2': 98.0, 'Ab2': 103.8, 'Bb2': 116.5,
    'C3': 130.8, 'D3': 146.8, 'Eb3': 155.6, 'F3': 174.6, 'G3': 196.0, 'Ab3': 207.7, 'Bb3': 233.1,
    'C4': 261.6, 'D4': 293.7, 'Eb4': 311.1, 'F4': 349.2, 'G4': 392.0, 'Ab4': 415.3, 'Bb4': 466.2,
    'C5': 523.3, 'D5': 587.3, 'Eb5': 622.3, 'F5': 698.5, 'G5': 784.0,
}

t_bakin    = wtime('Bakın') or 11.2
t_zihin    = wtime('Zihin') or 19.0
t_bastir   = wtime('Bastırmaya') or 23.2
t_cikar    = wtime('çıkar') or 26.5
t_1997     = wtime('1997') or 27.6
t_hatta    = wtime('Hatta') or 34.5
t_gosterdi = wtime('gösterdi') or 41.2
t_yani     = wtime('Yani') or 42.0
t_peki     = wtime('Peki') or (DUR - 1.2)

music = np.zeros(N)
beat = 60.0 / 112.0  # 112 bpm — modern meraklı & keskin psikoloji nabzı

# Bölüm 1: Hook & Kafe Suçlaması (0.00..t_bakin) — Cm9 meraklı vibraphone + pulse bas
hook_vibe = ['C4', 'G4', 'Eb4', 'D4', 'C4', 'Bb4', 'G4', 'F4']
hook_bass = ['C2', 'C2', 'Ab2', 'G2']
t = 0.0; k = 0
while t < t_bakin - 0.1:
    put(music, t, vibe(HZ[hook_vibe[k % len(hook_vibe)]], 0.46), 0.44)
    if k % 4 == 0:
        b = hook_bass[(k // 4) % len(hook_bass)]
        put(music, t, pulse_bass(HZ[b], 0.58), 0.44)
        put(music, t, epiano(HZ['C4' if b == 'C2' else 'Eb4'], 1.1), 0.28)
    elif k % 2 == 1:
        put(music, t, soft_rim(), 0.26)
    t += beat * 0.5; k += 1

# Bölüm 2: 1894 Viyana & Freud (t_bakin..t_zihin) — Derinleşen sıcak E-Piano akorları
v_chords = [('C2', ['C4', 'Eb4', 'G4']), ('Ab2', ['C4', 'Eb4', 'Ab4']), ('F2', ['C4', 'F4', 'Ab4']), ('G2', ['D4', 'G4', 'Bb4'])]
bar = 0
while t < t_zihin - 0.1:
    bn, notes = v_chords[bar % len(v_chords)]
    put(music, t, pulse_bass(HZ[bn], 0.72), 0.40)
    put(music, t, glass_pad(HZ[notes[0]], beat * 2.4), 0.26)
    for idx, nt in enumerate(notes):
        put(music, t + idx * beat * 0.5, epiano(HZ[nt], 0.95), 0.34)
    put(music, t + beat * 1.5, vibe(HZ[notes[2]], 0.42), 0.36)
    t += beat * 2.0; bar += 1

# Bölüm 3: Zihin Bastırma & [whispers] (t_zihin..t_1997) — Gizemli, seyrek, fısıltıya alan açan atmosfer!
put(music, t_zihin, glass_pad(HZ['C3'], max(1.5, t_1997 - t_zihin)), 0.30)
put(music, t_zihin + 0.2, epiano(HZ['Eb4'], 1.4), 0.28)
put(music, t_bastir - 0.2, glass_pad(HZ['G3'], max(1.2, t_1997 - t_bastir)), 0.22)
for st, nt in [(t_zihin + 1.4, 'G4'), (t_bastir + 0.5, 'C5'), (t_bastir + 2.0, 'Bb4')]:
    if st < t_1997 - 0.2:
        put(music, st, vibe(HZ[nt], 0.65), 0.26)

# Bölüm 4: 1997 Deneyi & Filtre (t_1997..t_hatta) — Eb Majör/C Minör canlı, parlak keşif ritmi!
t = t_1997; k = 0
lab_mel = ['Eb4', 'G4', 'Bb4', 'G4', 'F4', 'Bb4', 'C5', 'Bb4']
lab_bass = ['Eb2', 'Bb2', 'Ab2', 'G2']
while t < t_hatta - 0.1:
    put(music, t, vibe(HZ[lab_mel[k % len(lab_mel)]], 0.44), 0.46)
    if k % 4 == 0:
        put(music, t, pulse_bass(HZ[lab_bass[(k // 4) % len(lab_bass)]], 0.55), 0.46)
        put(music, t, epiano(HZ[lab_mel[k % len(lab_mel)]], 0.90), 0.34)
    elif k % 2 == 1:
        put(music, t, soft_rim(), 0.30)
    t += beat * 0.5; k += 1

# Bölüm 5: 96 Çift Doruğu (t_hatta..t_gosterdi) — Yükselen gerilim ve güçlü nabız!
doruk_mel = ['C5', 'G4', 'Eb4', 'G4', 'Ab4', 'G4', 'F4', 'D4']
doruk_bass = ['C2', 'Ab2', 'F2', 'G2']
k = 0
while t < t_gosterdi + 0.2:
    tension = np.clip((t - t_hatta) / max(1.0, t_gosterdi - t_hatta), 0, 1)
    put(music, t, vibe(HZ[doruk_mel[k % len(doruk_mel)]], 0.42), 0.46 + 0.14 * tension)
    if k % 2 == 0:
        put(music, t, pulse_bass(HZ[doruk_bass[(k // 4) % len(doruk_bass)]], 0.48), 0.46 + 0.14 * tension)
    else:
        put(music, t, soft_rim(), 0.34)
    if k % 4 == 0:
        put(music, t, epiano(HZ[doruk_mel[k % len(doruk_mel)]], 0.80), 0.36)
    t += beat * 0.5; k += 1

# Bölüm 6: Aynalı Koridor & [sighs] & Loop Dönüşü (t_gosterdi..DUR) — Dingin çözülme, başlangıçtaki Cm9'a bağlanır!
put(music, t_gosterdi + 0.3, glass_pad(HZ['C3'], max(1.2, DUR - t_gosterdi - 0.3)), 0.28)
for st, nt in [(t_yani + 0.5, 'G4'), (t_yani + 1.5, 'Eb4'), (t_yani + 2.5, 'D4'), (t_peki - 0.2, 'C4')]:
    if st < DUR - 0.15:
        put(music, st, epiano(HZ[nt], 1.1), 0.32)
        put(music, st, vibe(HZ[nt], 0.55), 0.26)

# Kusursuz ses loop'u: baş ve sonda 40ms yumuşak zarf (tıklama sıfır!)
fade_n = int(0.04 * SR)
music[:fade_n] *= np.linspace(0.55, 1.0, fade_n)
music[-fade_n:] *= np.linspace(1.0, 0.55, fade_n)

# ---------------- Olaya Bağlı SFX'ler (CUES ile birebir hizalı!)
sfx = np.zeros(N)

def sfx_whoosh(dur=0.48):
    n = int(dur * SR); tt = np.arange(n) / SR
    noise = band(rng.standard_normal(n), 280, 2600)
    env = np.sin(np.pi * tt / dur) ** 1.4
    sweep = np.sin(2 * np.pi * np.cumsum(190 + 620 * np.sin(np.pi * tt / dur)) / SR) * 0.14
    return (noise * 0.55 + sweep) * env * 0.68

def sfx_hit(dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (120 * np.exp(-tt * 14) + 48) * tt) * env_ad(n, 0.002, 0.16)
    crisp = band(rng.standard_normal(n), 950, 3800) * env_ad(n, 0.001, 0.03) * 0.42
    return (sub * 0.85 + crisp) * 0.68

def sfx_badge_pop(dur=0.28):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 380 + 420 * (1 - np.exp(-tt * 22))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.08) * 0.48

def sfx_table_slap(dur=0.42):
    n = int(dur * SR); tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (110 * np.exp(-tt * 18) + 42) * tt) * env_ad(n, 0.002, 0.14)
    slap = band(rng.standard_normal(n), 500, 2800) * env_ad(n, 0.001, 0.035) * 0.65
    return (thud * 0.8 + slap) * 0.72

def sfx_lantern_click(dur=0.55):
    n = int(dur * SR); tt = np.arange(n) / SR
    click = band(rng.standard_normal(n), 1400, 5200) * env_ad(n, 0.001, 0.022) * 0.55
    glow = (np.sin(2 * np.pi * 523.3 * tt) + 0.5 * np.sin(2 * np.pi * 784.0 * tt)) * env_ad(n, 0.02, 0.24) * 0.30
    return (click + glow) * 0.68

def sfx_chest_creak(dur=0.75):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 240 + 180 * (tt / dur) + 35 * np.sin(2 * np.pi * 16 * tt)
    creak = band(np.sin(2 * np.pi * np.cumsum(f) / SR), 180, 1400) * np.sin(np.pi * tt / dur) * 0.36
    pop = np.sin(2 * np.pi * (520 * np.exp(-tt * 10) + 180) * tt) * env_ad(n, 0.004, 0.16) * 0.35
    return (creak + pop) * 0.65

def sfx_filter_lock(dur=0.65):
    n = int(dur * SR); tt = np.arange(n) / SR
    mech = band(rng.standard_normal(n), 1200, 4800) * env_ad(n, 0.001, 0.028) * 0.50
    tone = (np.sin(2 * np.pi * 622.3 * tt) + 0.5 * np.sin(2 * np.pi * 932.3 * tt)) * env_ad(n, 0.008, 0.24) * 0.36
    return (mech + tone) * 0.68

def sfx_radar_ping(dur=0.85):
    n = int(dur * SR); out = np.zeros(n)
    for i in range(3):
        m = int(0.22 * SR); tt = np.arange(m) / SR
        ping = np.sin(2 * np.pi * (784 + i * 90) * tt) * env_ad(m, 0.003, 0.08)
        put(out, i * 0.24, ping, 0.42)
    return out

def sfx_mirror_chime(dur=0.90):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 784.0 * tt)
         + 0.55 * np.sin(2 * np.pi * 1046.5 * tt)
         + 0.35 * np.sin(2 * np.pi * 1568.0 * tt))
    return x * env_ad(n, 0.02, dur * 0.36) * 0.30

SFX_MAP = {
    'whoosh': sfx_whoosh, 'hit': sfx_hit, 'badge_pop': sfx_badge_pop,
    'table_slap': sfx_table_slap, 'lantern_click': sfx_lantern_click,
    'chest_creak': sfx_chest_creak, 'filter_lock': sfx_filter_lock,
    'radar_ping': sfx_radar_ping, 'mirror_chime': sfx_mirror_chime,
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

# Vokal efekt anlarında ekstra ducking: [whispers] ve [sighs] kristal netliğinde duyulsun!
w_a = max(0, int((t_bastir - 0.15) * SR)); w_b = min(N, int((t_cikar + 0.55) * SR))
s_a = max(0, int((t_gosterdi + 0.15) * SR)); s_b = min(N, int((t_yani + 0.65) * SR))
duck[w_a:w_b] *= 0.38
duck[s_a:s_b] *= 0.32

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

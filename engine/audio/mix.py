# mix.py — original score + sound effects synthesized with numpy, mixed under the voice.
#   python mix.py <story_dir> [--manifest <path/to/video_id.json>]
# Reads <story>/voice/voice.wav and <story>/audio/cues.json (written by render.mjs), writes <story>/audio/mix.wav
# (+ music.wav / sfx.wav stems). No samples, no libraries beyond numpy + ffmpeg.
import sys, json, subprocess, pathlib, argparse
import numpy as np

SR = 48000

def parse_args():
    p = argparse.ArgumentParser(add_help=False)
    p.add_argument('story', help='Story directory (e.g. stories/is-odasi)')
    p.add_argument('--manifest', default=None, help='Optional path to manifests/video_<id>.json')
    p.add_argument('--human-segment', action='append', default=[], help='Optional human audio segment: <path:start_sec[:end_sec]>')
    return p.parse_args()

args = parse_args()
story = pathlib.Path(args.story)
cues = json.load(open(story / 'audio' / 'cues.json', encoding='utf-8'))
DUR = float(cues['DUR'])
N = int(DUR * SR)

def find_manifest(story_dir: pathlib.Path, explicit_path):
    if explicit_path:
        p = pathlib.Path(explicit_path)
        return json.load(open(p, encoding='utf-8')) if p.exists() else None
    repo_root = pathlib.Path(__file__).resolve().parents[2]
    manifests_dir = repo_root / 'manifests'
    if not manifests_dir.exists():
        return None
    slug = story_dir.name
    direct = manifests_dir / f'video_{slug}.json'
    if direct.exists():
        return json.load(open(direct, encoding='utf-8'))
    for f in sorted(manifests_dir.glob('video_*.json')):
        try:
            data = json.load(open(f, encoding='utf-8'))
            if data.get('story_slug') == slug or str(data.get('id')) == slug:
                return data
        except Exception:
            continue
    return None

manifest = find_manifest(story, args.manifest)
seed = int(manifest['seed']) if manifest and manifest.get('seed') else 7
rng = np.random.default_rng(seed)

def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def save(p, x):
    x = np.clip(x, -1, 1); st = np.stack([x, x], 1) if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(p)], input=st.astype(np.float32).tobytes(), check=True)
def band(x, lo, hi):            # FFT band-pass with soft edges
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(X * m, len(x))
def env_ad(n, a, d):            # attack / exponential decay envelope (seconds)
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))
def put(buf, t, x, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(x))
    if i < len(buf) and j > i: buf[i:j] += x[:j - i] * g

# ------------------------------------------------------------------ instruments
def pluck(freq, dur=1.2, bright=.5):            # Karplus-Strong: an oud-like string
    n = int(dur * SR); p = max(2, int(SR / max(freq, 20)))
    buf = rng.uniform(-1, 1, p) * 1.0; out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * (.994 + bright * .004)
    return out * env_ad(n, .002, dur * .5)

def piano_note(freq, dur=1.1, bright=.6):
    n = int(dur * SR); t = np.arange(n) / SR
    sig = (
        1.0 * np.sin(2 * np.pi * freq * t)
        + 0.45 * bright * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 3.5)
        + 0.22 * bright * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 5.5)
    )
    return sig * env_ad(n, .003, dur * .42) * .45

def epiano_note(freq, dur=1.2, bright=.55):
    n = int(dur * SR); t = np.arange(n) / SR
    bell = np.sin(2 * np.pi * freq * 7 * t) * np.exp(-t * 14) * .25 * bright
    body = np.sin(2 * np.pi * freq * t) + .3 * np.sin(2 * np.pi * freq * 2 * t)
    return (body + bell) * env_ad(n, .004, dur * .55) * .4

def synth_note(freq, dur=.7, bright=.65):
    n = int(dur * SR); t = np.arange(n) / SR
    saw = ((t * freq) % 1 * 2 - 1) * .6 + ((t * freq * 1.005) % 1 * 2 - 1) * .4
    hi = 700 + bright * 2800
    return band(saw, 60, hi) * env_ad(n, .01, dur * .45) * .35

def marimba_note(freq, dur=.6, bright=.6):
    n = int(dur * SR); t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * freq * t) + .25 * bright * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 18)
    return sig * env_ad(n, .002, dur * .25) * .5

def string_note(freq, dur=1.5, bright=.55):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t)
    saw = ((t * freq * vib) % 1 * 2 - 1) + ((t * freq * 0.996 * vib) % 1 * 2 - 1)
    return band(saw, 120, 1200 + bright * 1600) * env_ad(n, .18, dur * .6) * .22

def drum(kind='dum'):                            # frame drum: dum (low) / tek (slap)
    n = int(.4 * SR); t = np.arange(n) / SR
    if kind == 'dum': return np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 30)) * t) * env_ad(n, .001, .16) * .9
    if kind == 'tick': return band(rng.standard_normal(n), 2500, 7500) * env_ad(n, .0004, .018) * .45
    if kind == 'wood': return np.sin(2 * np.pi * 680 * t) * env_ad(n, .0005, .03) * .4
    return band(rng.standard_normal(n), 1500, 6000) * env_ad(n, .0005, .03) * .5 + np.sin(2 * np.pi * 330 * t) * env_ad(n, .001, .04) * .2

def pad(freq, dur, amp=.08):                     # soft drone: detuned saws, low-passed
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(((t * freq * d) % 1 * 2 - 1) for d in (1, 1.004, .997, 2.002))
    x = band(x, 40, 900) * amp
    fade = np.minimum(1, np.minimum(t / .8, (dur - t) / .8)); return x * fade

def build_manifest_score(m):
    music_cfg = m.get('music', {})
    base_bpm = float(music_cfg.get('tempo_bpm', 100))
    family = music_cfg.get('enstruman_ailesi', 'piyano')
    sp = music_cfg.get('synth_params', {})
    root = float(sp.get('scale_root_hz', 220.0))
    scale_type = sp.get('scale_type', 'minor')
    bright = float(sp.get('brightness', 0.58))
    perc = sp.get('percussion', 'soft')
    is_long = m.get('format') == 'long'

    # Bölüm sınırları & yoğunluk eğrisi (format: long)
    chapters_file = story / 'chapters.json'
    chapters = []
    if chapters_file.exists():
        try:
            raw_ch = json.load(open(chapters_file, encoding='utf-8'))
            chapters = raw_ch if isinstance(raw_ch, list) else raw_ch.get('chapters', [])
        except Exception:
            chapters = []
    if not chapters and isinstance(m.get('chapters'), list):
        chapters = m.get('chapters', [])

    intensity_curve = m.get('intensity_curve') or []
    def curve_energy(t_sec, ch_idx):
        base_e = 0.72 + 0.35 * np.sin(np.pi * (t_sec / max(DUR, 1e-6)))
        if intensity_curve:
            pts = sorted(intensity_curve, key=lambda x: float(x.get('t', 0)))
            for i in range(len(pts) - 1):
                t0, e0 = float(pts[i].get('t', 0)), float(pts[i].get('level', 0.7))
                t1, e1 = float(pts[i + 1].get('t', DUR)), float(pts[i + 1].get('level', 0.7))
                if t0 <= t_sec <= t1 and t1 > t0:
                    u = (t_sec - t0) / (t1 - t0)
                    base_e = 0.55 + 0.55 * (e0 + (e1 - e0) * u)
                    break
        if chapters:
            base_e *= (0.92 + 0.14 * ((ch_idx % 3) / 2.0))
        return base_e

    scales = {
        'major': [0, 2, 4, 5, 7, 9, 11, 12],
        'minor': [0, 2, 3, 5, 7, 8, 10, 12],
        'hijaz': [0, 1, 4, 5, 7, 8, 10, 12],
    }
    semitones = scales.get(scale_type, scales['minor'])
    notes = [root * (2 ** (s / 12.0)) for s in semitones]
    motif_idx = rng.integers(0, len(notes), size=8)

    def render_voice(freq, dur, ch_idx=0):
        # Bölümler arası ince tını/enstrüman varyasyonu
        eff_bright = np.clip(bright + (0.06 if ch_idx % 2 == 1 else -0.04), 0.3, 0.9)
        if family == 'piyano':
            return piano_note(freq, dur, eff_bright)
        if family == 'elektrik_piyano':
            return epiano_note(freq, dur, eff_bright)
        if family == 'synth':
            return synth_note(freq, dur * .75, eff_bright)
        if family == 'vurmalilar_marimba':
            return marimba_note(freq, dur * .65, eff_bright)
        if family == 'yaylilar':
            return string_note(freq, dur * 1.15, eff_bright)
        if family in ('akustik_gitar', 'ud_kanun'):
            return pluck(freq, dur, eff_bright) * .45
        if family == 'lo_fi_ritim':
            return epiano_note(freq, dur * .9, eff_bright * .8)
        return pad(freq, dur * 1.1, .14)

    music = np.zeros(N)
    t = 0.0
    k = 0
    while t < DUR - 0.35:
        ch_idx = 0
        if chapters:
            for ci, ch in enumerate(chapters):
                s_t = float(ch.get('start', ch.get('start_sec', 0)))
                e_t = float(ch.get('end', DUR))
                if s_t <= t < e_t:
                    ch_idx = ci
                    break
        # Bölüm başına hafif tempo salınımı (±%4)
        ch_bpm = base_bpm * (1.0 + (0.03 if ch_idx % 2 == 1 else -0.02)) if is_long else base_bpm
        beat = 60.0 / max(ch_bpm, 40.0)
        b = int(round(t / beat))
        progress = t / max(DUR, 1e-6)
        energy = curve_energy(t, ch_idx)
        # Bölüm geçişlerinde 0.8 sn yumuşak müzik geçişi (azalma)
        ch_fade = 1.0
        if chapters and ch_idx > 0:
            cur_start = float(chapters[ch_idx].get('start', chapters[ch_idx].get('start_sec', 0)))
            if t - cur_start < 0.8:
                ch_fade = 0.35 + 0.65 * ((t - cur_start) / 0.8)
        if family == 'ambient_pad':
            if b % 4 == 0:
                f = notes[(motif_idx[k % len(motif_idx)] + ch_idx) % len(notes)] * 0.5
                put(music, t, pad(f, min(beat * 4.2, DUR - t), .09 * energy * ch_fade))
                k += 1
        else:
            if b % 2 == 0 or (progress > 0.4 and progress < 0.8 and b % 2 == 1):
                f = notes[(motif_idx[k % len(motif_idx)] + (ch_idx % 2)) % len(notes)]
                put(music, t, render_voice(f, min(beat * 1.6, DUR - t), ch_idx), .42 * energy * ch_fade)
                k += 1
        if perc != 'none':
            if b % 4 == 0:
                put(music, t, drum('dum'), .38 * energy * ch_fade)
            if b % 4 == 2:
                d_kind = 'wood' if perc == 'wood' else 'tick' if perc in ('tick', 'electronic') else 'tek'
                put(music, t, drum(d_kind), .24 * energy * ch_fade)
        t += beat
    put(music, 0, pad(root * 0.5, min(DUR, DUR * 0.9), .045))

    # Desen kırıcı "silence_beat" anlarında müziği yumuşakça kıs (ducking)
    pis = list(m.get('pattern_interrupts') or [])
    for ch in chapters:
        s_t = float(ch.get('start', ch.get('start_sec', 0)))
        ch_pis = []
        if isinstance(ch.get('pattern_interrupt'), dict):
            ch_pis.append(ch.get('pattern_interrupt'))
        if isinstance(ch.get('pattern_interrupts'), list):
            ch_pis.extend([x for x in ch.get('pattern_interrupts') if isinstance(x, dict)])
        for pi in ch_pis:
            pis.append({**pi, 't': s_t + float(pi.get('t', 0))})
    seen_silence = set()
    for pi in pis:
        if pi.get('type') == 'silence_beat':
            t0 = float(pi.get('t', 0))
            key_t = round(t0, 2)
            if key_t in seen_silence:
                continue
            seen_silence.add(key_t)
            d_pi = float(pi.get('dur', pi.get('duration_sec', 1.3)))
            i0 = max(0, int(t0 * SR))
            i1 = min(N, int((t0 + d_pi) * SR))
            if i1 > i0:
                ramp = min(int(0.15 * SR), (i1 - i0) // 3)
                env = np.full(i1 - i0, 0.05)
                if ramp > 0:
                    env[:ramp] = np.linspace(1.0, 0.05, ramp)
                    env[-ramp:] = np.linspace(0.05, 1.0, ramp)
                music[i0:i1] *= env

    return music

score_py = story / 'audio' / 'score.py'
if score_py.exists():
    # hikâyeye özel, yeni bestelenmiş skor (MASTER §17.10): şablon skoru ve sessizlik kısmalarını devre dışı bırakır
    _ns = {}; exec(compile(open(score_py, encoding='utf-8').read(), str(score_py), 'exec'), _ns)
    music = np.asarray(_ns['build'](DUR, SR, {'band': band, 'env_ad': env_ad, 'put': put, 'pad': pad}), dtype=np.float64)[:N]
    music = np.pad(music, (0, max(0, N - len(music))))
elif manifest:
    music = build_manifest_score(manifest)
else:
    # ------------------------------------------------------------------ legacy score (Hicaz on D, 100 bpm)
    HZ = {'D3': 146.8, 'Eb3': 155.6, 'F#3': 185.0, 'G3': 196.0, 'A3': 220.0, 'Bb3': 233.1, 'C4': 261.6, 'D4': 293.7, 'Eb4': 311.1, 'F#4': 370.0, 'A2': 110.0, 'D2': 73.4}
    music = np.zeros(N)
    beat = 60 / 100
    cut = next((c['t'] for c in cues['cues'] if c['type'] == 'cut'), DUR * .6)
    soot = sorted(c['t'] for c in cues['cues'] if c['type'] == 'whoosh')
    t_soot = soot[1] if len(soot) > 1 else cut + 3.6
    t_call = soot[2] if len(soot) > 2 else t_soot + 4.2
    motif = ['D4', 'Eb4', 'F#4', 'Eb4', 'D4', 'C4', 'Bb3', 'A3']
    t = 0.0; k = 0
    while t < DUR - .5:
        sec = 'hall' if t < cut else 'kitchen' if t < t_soot else 'soot' if t < t_call else 'call'
        b = int(round(t / beat))
        if sec != 'soot':
            if b % 2 == 0: put(music, t, pluck(HZ[motif[k % len(motif)]], 1.0, .6), .32 if sec != 'call' else .26); k += 1
            if sec == 'kitchen' and b % 2 == 1: put(music, t, pluck(HZ['A3'], .6, .8), .18)
        if b % 4 == 0: put(music, t, drum('dum'), .5 if sec != 'call' else .3)
        if b % 4 == 2 and sec != 'call': put(music, t, drum('tek'), .35)
        if sec == 'hall' and b % 4 == 3: put(music, t + beat / 2, drum('tek'), .25)
        t += beat
    put(music, 0, pad(HZ['D2'], cut + .3, .07))
    put(music, t_soot, pad(HZ['A2'] * .5, t_call - t_soot + .3, .1))
    put(music, t_call, pad(HZ['D3'], DUR - t_call, .06))
    for f in ('D3', 'A3', 'D4', 'F#4'): put(music, DUR - 1.4, pluck(HZ[f], 1.4, .3), .3)

# ------------------------------------------------------------------ effects
sfx = np.zeros(N)
def noise(d): return rng.standard_normal(int(round(d * SR)))

sfx_type_map = {}
if manifest and isinstance(manifest.get('sfx_set'), list):
    for item in manifest['sfx_set']:
        if isinstance(item, dict) and item.get('id') and item.get('synth_type'):
            sfx_type_map[item['id']] = item['synth_type']

for c in cues['cues']:
    t0, raw_ty, d = c['t'], c['type'], c.get('dur', 1.0)
    ty = sfx_type_map.get(raw_ty, raw_ty)
    n = int(d * SR)
    if ty == 'whoosh':
        x = noise(.45); tt = np.arange(len(x)) / SR
        x = band(x, 300, 3500) * np.sin(np.pi * tt / .45) ** 2; put(sfx, t0, x, .35)
    elif ty == 'rise':
        x = noise(d); tt = np.arange(len(x)) / SR
        x = band(x, 250, 2600) * (tt / max(d, 1e-4)) ** 1.7 * np.minimum(1, (d - tt) / .06); put(sfx, t0, x, .3)
    elif ty == 'lock':
        nb = int(.6 * SR); tt = np.arange(nb) / SR
        x = band(noise(.6), 1800, 8000)[:nb] * env_ad(nb, .0004, .01) * 1.3 + np.sin(2 * np.pi * 150 * tt) * env_ad(nb, .001, .045) * .9
        x += sum(np.sin(2 * np.pi * f * tt) * env_ad(nb, .0005, dc) * a for f, dc, a in [(860, .05, .8), (1730, .1, .6), (2950, .13, .45), (4410, .08, .3)])
        put(sfx, t0, x, .5)
    elif ty == 'shutters':
        for i in range(3):
            x = band(noise(.12), 500, 1800) * env_ad(int(.12 * SR), .001, .025); put(sfx, t0 + i * .13, x, .55)
    elif ty == 'wind':
        x = band(noise(d), 200, 1400); tt = np.arange(len(x)) / SR
        x *= (.55 + .45 * np.sin(2 * np.pi * .7 * tt)) * np.minimum(1, np.minimum(tt / .6, (d - tt) / .6)); put(sfx, t0, x, .16)
    elif ty == 'cut':
        put(sfx, t0, np.sin(2 * np.pi * 90 * np.arange(int(.3 * SR)) / SR) * env_ad(int(.3 * SR), .002, .08), .3)
    elif ty == 'simmer':
        x = band(noise(d), 2000, 8000) * .05
        for _ in range(int(d * 14)):
            tb = rng.uniform(0, max(0.01, d - .1)); fb = rng.uniform(300, 750); nb = int(.06 * SR)
            b2 = np.sin(2 * np.pi * np.linspace(fb, fb * 1.6, nb) * np.arange(nb) / SR) * env_ad(nb, .002, .015)
            i = int(tb * SR); x[i:i + nb] += b2[:max(0, len(x) - i)] * .25
        put(sfx, t0, x * np.minimum(1, np.arange(len(x)) / SR / .3), .55)
    elif ty == 'boom':
        nb = int(1.2 * SR); tt = np.arange(nb) / SR
        x = np.sin(2 * np.pi * (48 + 30 * np.exp(-tt * 8)) * tt) * env_ad(nb, .003, .35) + band(noise(1.2), 60, 400) * env_ad(nb, .002, .12) * .4
        put(sfx, t0, x, .6)
    elif ty == 'scrape':
        x = np.zeros(n)
        for i in range(int(d * 5)):
            ns = int(.14 * SR); s = band(noise(.14), 1800, 5000) * np.sin(np.pi * np.arange(ns) / ns)
            j = int(i / 5 * SR); x[j:j + ns] += s[:max(0, min(ns, n - j))]
        put(sfx, t0, x, .22)
    elif ty == 'stir':
        x = band(noise(d), 150, 900); tt = np.arange(len(x)) / SR
        x *= (.5 + .5 * np.sin(2 * np.pi * 1.1 * tt)) ** 2 * np.minimum(1, np.minimum(tt / .2, (d - tt) / .2)); put(sfx, t0, x, .3)
    elif ty == 'pen':
        x = np.zeros(n)
        for _ in range(int(d * 7)):
            ts = rng.uniform(0, max(0.01, d - .2)); ns = int(rng.uniform(.08, .2) * SR)
            s = band(noise(ns / SR), 2500, 9000) * np.sin(np.pi * np.arange(ns) / ns) ** 2; j = int(ts * SR); x[j:j + ns] += s[:max(0, min(ns, n - j))]
        put(sfx, t0, x, .12)
    elif ty == 'shimmer':
        nb = int(2.2 * SR); tt = np.arange(nb) / SR
        x = sum(np.sin(2 * np.pi * f * tt) * env_ad(nb, .01 + i * .06, .9) for i, f in enumerate([1174.7, 1480, 1760, 2349.3])) / 4
        put(sfx, t0, x, .22)
    elif ty == 'lamps':
        x = band(noise(d), 80, 600) * .25
        for _ in range(int(d * 3)):
            j = int(rng.uniform(0, max(0.01, d - .05)) * SR); x[j:j + 200] += rng.standard_normal(min(200, max(0, len(x) - j))) * .6 * np.exp(-np.arange(min(200, max(0, len(x) - j))) / 40)
        put(sfx, t0, x * np.minimum(1, np.arange(len(x)) / SR / .5), .06)

    # --- Görüldü v3 konuya özel sesler (prosedürel) ---
    elif ty == 'alarm':      # duman alarmı: 3.1 kHz kesik bip (0.12 açık / 0.1 kapalı)
        tt = np.arange(n) / SR; gate = ((tt % .22) < .12).astype(float)
        x = np.sign(np.sin(2 * np.pi * 3100 * tt)) * .5 + np.sin(2 * np.pi * 3100 * tt) * .5
        put(sfx, t0, band(x * gate, 1500, 6000) * np.minimum(1, (d - tt) / .1), c.get('g', .16))
    elif ty == 'buzz':       # telefon titreşimi: 160 Hz uğultu, iki darbe
        tt = np.arange(n) / SR; gate = ((tt % .45) < .3).astype(float)
        x = np.sin(2 * np.pi * 160 * tt) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 32 * tt))) * gate
        put(sfx, t0, band(x, 90, 900), .5)
    elif ty == 'pop':        # mesaj gönder / gelen: kısa yukarı kayan ton
        nb = int(.16 * SR); tt = np.arange(nb) / SR
        x = np.sin(2 * np.pi * np.cumsum(np.linspace(700, 1500, nb)) / SR) * env_ad(nb, .002, .05)
        put(sfx, t0, x, c.get('g', .45))
    elif ty == 'tick':       # mavi tik: iki küçük tık
        for i, f in enumerate([2200, 2700]):
            nb = int(.05 * SR); tt = np.arange(nb) / SR
            put(sfx, t0 + i * .09, np.sin(2 * np.pi * f * tt) * env_ad(nb, .001, .012), .4)
    elif ty == 'rain':       # otobüs camında yağmur
        x = band(noise(d), 800, 7000) * .5; tt = np.arange(len(x)) / SR
        for _ in range(int(d * 22)):
            j = int(rng.uniform(0, max(0.01, d - .03)) * SR); nb = min(int(.02 * SR), len(x) - j)
            x[j:j + nb] += band(noise(.02), 2000, 6000)[:nb] * np.exp(-np.arange(nb) / 120) * 1.5
        put(sfx, t0, x * np.minimum(1, np.minimum(tt / 1.0, (d - tt) / 1.2)), .1)
    elif ty == 'thud':       # tahta kule / telefon masaya
        nb = int(.4 * SR); tt = np.arange(nb) / SR
        x = np.sin(2 * np.pi * (110 + 80 * np.exp(-tt * 30)) * tt) * env_ad(nb, .002, .07) + band(noise(.4), 200, 1500)[:nb] * env_ad(nb, .001, .03) * .6
        put(sfx, t0, x, c.get('g', .5))
    elif ty == 'keys':       # klavye / ekran tıklamaları
        x = np.zeros(n)
        for _ in range(int(d * 9)):
            j = int(rng.uniform(0, max(0.01, d - .03)) * SR); nb = min(int(.025 * SR), n - j)
            x[j:j + nb] += band(noise(.025), 1500, 6000)[:nb] * env_ad(nb, .0005, .004)
        put(sfx, t0, x, .3)
    elif ty == 'coin':       # bozuk para
        nb = int(.5 * SR); tt = np.arange(nb) / SR
        x = sum(np.sin(2 * np.pi * f * tt) * env_ad(nb, .001, .12) * a for f, a in [(2637, .6), (3951, .4), (5274, .2)])
        put(sfx, t0, x, .25)
    elif ty == 'clock':      # saat tiktakı (c.rate tık/sn)
        rate = c.get('rate', 2)
        for i in range(int(d * rate)):
            nb = int(.03 * SR); tt = np.arange(nb) / SR
            put(sfx, t0 + i / rate, band(noise(.03), 2500, 7000)[:nb] * env_ad(nb, .0005, .006) + np.sin(2 * np.pi * (1300 if i % 2 else 1000) * tt) * env_ad(nb, .0005, .008) * .5, .4)
    elif ty == 'hum':        # fMRI tarayıcı uğultusu + vuruntu
        tt = np.arange(n) / SR; x = band(noise(d), 60, 300) * .6 + np.sign(np.sin(2 * np.pi * 4 * tt)) * np.sin(2 * np.pi * 420 * tt) * .15
        put(sfx, t0, x * np.minimum(1, np.minimum(tt / .8, (d - tt) / .8)), .12)
# ------------------------------------------------------------------ mix: voice on top, music ducked under it
voice_path = story / 'voice' / 'voice.wav'
if voice_path.exists():
    voice = load(voice_path)
    voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
else:
    voice = np.zeros(N, dtype=np.float32)

def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-5] ** 2)) if np.any(np.abs(x) > 1e-5) else 1

# Madde F: İnsan sesi bölümlerini (wav/mp3) birleştir ve seviye dengesi + crossfade uygula
human_segments = []
if manifest and isinstance(manifest.get('voice'), dict):
    for seg in manifest['voice'].get('human_segments') or []:
        if isinstance(seg, dict) and seg.get('path'):
            human_segments.append(seg)
for raw_seg in args.human_segment:
    parts = raw_seg.split(':')
    if len(parts) >= 2:
        human_segments.append({
            'path': parts[0],
            'start_sec': float(parts[1]),
            'end_sec': float(parts[2]) if len(parts) > 2 else None,
        })

if human_segments:
    ref_rms = rms(voice) if np.any(np.abs(voice) > 1e-5) else 0.08
    fade_samples = int(0.03 * SR)
    for seg in human_segments:
        seg_path = pathlib.Path(seg['path'])
        if not seg_path.is_absolute():
            seg_path = story / seg_path if (story / seg_path).exists() else pathlib.Path(__file__).resolve().parents[2] / seg_path
        if not seg_path.exists():
            continue
        seg_audio = load(seg_path)
        seg_rms = rms(seg_audio)
        if seg_rms > 1e-6:
            seg_audio = seg_audio * (ref_rms / seg_rms)
        start_i = max(0, int(float(seg.get('start_sec', 0)) * SR))
        max_len = N - start_i
        if seg.get('end_sec') is not None:
            max_len = min(max_len, max(0, int((float(seg['end_sec']) - float(seg.get('start_sec', 0))) * SR)))
        seg_len = min(len(seg_audio), max_len)
        if seg_len <= 0:
            continue
        seg_slice = seg_audio[:seg_len].copy()
        f = min(fade_samples, seg_len // 4)
        if f > 0:
            fade_in = np.linspace(0.0, 1.0, f)
            fade_out = np.linspace(1.0, 0.0, f)
            voice[start_i:start_i + f] = voice[start_i:start_i + f] * (1.0 - fade_in) + seg_slice[:f] * fade_in
            if seg_len > 2 * f:
                voice[start_i + f:start_i + seg_len - f] = seg_slice[f:seg_len - f]
            voice[start_i + seg_len - f:start_i + seg_len] = (
                voice[start_i + seg_len - f:start_i + seg_len] * (1.0 - fade_out) + seg_slice[seg_len - f:] * fade_out
            )
        else:
            voice[start_i:start_i + seg_len] = seg_slice

win = int(.05 * SR); ve = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode='same'))
active = np.convolve((ve > .02).astype(float), np.ones(int(.25 * SR)) / int(.25 * SR), mode='same')
duck = 1 - .45 * np.clip(active, 0, 1)
vr = rms(voice)
music *= (vr / max(rms(music), 1e-6)) * 10 ** (-17 / 20)        # music ~17 dB under the voice (before ducking)
sfx *= (vr / max(rms(sfx), 1e-6)) * 10 ** (-16 / 20)           # effects ~11 dB under in LUFS terms
mix = voice + music * duck + sfx
fade = np.ones(N); fl = min(N, int(.3 * SR)); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade
out = story / 'audio'
save(out / 'music.wav', music * duck); save(out / 'sfx.wav', sfx)
save(out / 'premix.wav', mix / max(1e-6, np.abs(mix).max()) * .7)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'premix.wav'), '-af', 'loudnorm=I=-14:TP=-2.3:LRA=11,aresample=48000', str(out / 'mix.wav')], check=True)
print('OK mix.wav', round(DUR, 2), 's', f'(seed={seed})')

# bosluk_kes.py — shorten the pauses in a voice take, then (optionally) speed it up.
#   python bosluk_kes.py <in.wav> <words.json> <out.wav> [tempo=1.0] [--long] [--chapters <chapters.json>]
# Short profile (default): sentence end .22 s, comma .14 s, inside a phrase .09 s, lead-in .03 s.
# Long profile (--long): sentence end 0.50-0.80 s (target 0.65 s), chapter transition 1.0-1.5 s (target 1.25 s),
#   comma 0.28 s, mid 0.14 s, lead-in 0.05 s, and tempo <= 1.10.
import sys, json, subprocess, argparse
import numpy as np

parser = argparse.ArgumentParser(add_help=False)
parser.add_argument('src')
parser.add_argument('wj')
parser.add_argument('dst')
parser.add_argument('tempo', nargs='?', type=float, default=1.0)
parser.add_argument('--long', action='store_true', dest='long_mode')
parser.add_argument('--chapters', default=None)
args = parser.parse_args()

src, wj, dst = args.src, args.wj, args.dst
tempo = float(args.tempo)

if args.long_mode and tempo > 1.10 + 1e-6:
    print(f'HATA: Uzun video (--long) modunda tempo en fazla 1.10 olabilir (verilen: {tempo}).', file=sys.stderr)
    sys.exit(1)

SR = 24000
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, np.float32).copy()
words = json.load(open(wj, encoding='utf-8'))['words']

chapter_bounds = []
if args.chapters:
    ch_raw = json.load(open(args.chapters, encoding='utf-8'))
    ch_list = ch_raw if isinstance(ch_raw, list) else ch_raw.get('chapters', [])
    chapter_bounds = [float(c['start']) for c in ch_list[1:] if 'start' in c]

# 10 ms frames, silence = 40 dB under the loud speech level
hop = SR // 100
n_frames = len(y) // hop
if n_frames == 0:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'pcm_s16le', dst], input=y.astype(np.float32).tobytes(), check=True)
    sys.exit(0)

fr = np.sqrt(np.mean(y[:n_frames * hop].reshape(-1, hop) ** 2, 1) + 1e-12)
db = 20 * np.log10(fr)
quiet = db < np.percentile(db, 95) - 40
runs, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        runs.append((i * hop, j * hop)); i = j
    else: i += 1

def kind(t, dur):          # punctuation + optional chapter transition check
    if args.long_mode:
        if any(abs(t - cb) <= 1.5 for cb in chapter_bounds):
            return 'chapter'
        if dur >= 0.95:
            return 'chapter'
    w = [x for x in words if x['start'] < t]
    if not w: return 'lead'
    p = w[-1]['word'].rstrip('"\'')
    return 'end' if p[-1:] in '.:?!' else 'comma' if p[-1:] in ',;' else 'mid'

if args.long_mode:
    TARGET = {'lead': .05, 'end': .65, 'chapter': 1.25, 'comma': .28, 'mid': .14}
    MAX_KEEP = {'end': .80, 'chapter': 1.50}
else:
    TARGET = {'lead': .03, 'end': .22, 'comma': .14, 'mid': .09}
    MAX_KEEP = {}

keep, cur, log = [], 0, []
for a, b in runs:
    dur = (b - a) / SR
    k = 'lead' if a == 0 else 'tail' if b >= len(y) - hop else kind((a + b) / 2 / SR, dur)
    tgt = .30 if k == 'tail' else TARGET[k]
    if args.long_mode and k in MAX_KEEP and dur <= MAX_KEEP[k]:
        continue
    if dur <= tgt + .02: continue
    h = int(tgt * SR / 2)
    cut_a, cut_b = (a, b - int(tgt * SR)) if k == 'lead' else (a + h, b - h) if k != 'tail' else (a + int(tgt * SR), b)
    keep.append((cur, cut_a)); cur = cut_b
    log.append((round(a / SR, 2), round(dur, 2), k, round(tgt, 2)))
keep.append((cur, len(y)))

# join with 8 ms crossfades
xf = int(.008 * SR); out = y[keep[0][0]:keep[0][1]].copy()
for a, b in keep[1:]:
    seg = y[a:b].copy()
    if len(out) > xf and len(seg) > xf:
        r = np.linspace(0, 1, xf, dtype=np.float32)
        out[-xf:] = out[-xf:] * (1 - r) + seg[:xf] * r; seg = seg[xf:]
    out = np.concatenate([out, seg])

for l in log: print('pause at %6.2fs  %.2fs (%s) -> %.2fs' % l)
print('length %.2fs -> %.2fs' % (len(y) / SR, len(out) / SR))
af = ['-af', f'atempo={tempo}'] if abs(tempo - 1.0) > 1e-4 else []
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *af,
                '-c:a', 'pcm_s16le', dst], input=out.astype(np.float32).tobytes(), check=True)
print('tempo x%.2f -> %.2fs' % (tempo, len(out) / SR / tempo))

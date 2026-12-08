# dub_align.py — dış (ör. İngilizce) TTS kaydını orijinal anlatımın cümle zamanlarına oturtur ve müzik+efektle karıştırır.
# Kullanım: .venv/bin/python tools/dub_align.py <story_dir> <dub.wav> <dub_words.json> <out_prefix>
#   <story>/voice/en_dub.json  : [{id,start,window,en}]  (cümle başına hedef başlangıç = orijinal cümle başlangıcı)
#   <dub_words.json>           : faster-whisper kelime zamanları [{w,s,e}] (dub kaydından)
#   <story>/audio/music.wav, sfx.wav, voice/voice.wav : orijinal karışımın stemleri (seviye referansı)
# Çıktı: <out_prefix>_voice.wav (hizalı ses), <out_prefix>.wav (karışım, -14 LUFS), rapor.
import sys, json, re, subprocess, difflib, pathlib
import numpy as np
SR = 48000
story, dub, wj, outp = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]

def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def save(p, x):
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(p)], input=np.clip(st, -1, 1).astype(np.float32).tobytes(), check=True)
def tempo(x, f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={f:.4f}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def rms(x):
    a = x[np.abs(x) > 1e-3]; return float(np.sqrt(np.mean(a ** 2))) if len(a) else 1.0
norm = lambda w: re.sub(r"[^a-z0-9]", '', w.lower())

S = json.load(open(story / 'voice' / 'en_dub.json'))
W = json.load(open(wj))
A = load(dub)
# 1) senaryo kelimeleri ↔ tanınan kelimeler eşleme
sw, sid = [], []
for s in S:
    for w in s['en'].split(): sw.append(norm(w)); sid.append(s['id'])
hw = [norm(w['w']) for w in W]
first, last = {}, {}
for a, b, n in difflib.SequenceMatcher(None, sw, hw, autojunk=False).get_matching_blocks():
    for k in range(n):
        i = sid[a + k]; t0, t1 = W[b + k]['s'], W[b + k]['e']
        first[i] = min(first.get(i, 1e9), t0); last[i] = max(last.get(i, 0), t1)
miss = [s['id'] for s in S if s['id'] not in first]
assert not miss, f'eşleşmeyen cümleler: {miss}'
# 2) kesim noktaları: iki cümle arasındaki en sessiz an
env = np.sqrt(np.convolve(A ** 2, np.ones(480) / 480, mode='same'))
cuts = [max(0, first[S[0]['id']] - 0.15)]
for p, q in zip(S, S[1:]):
    a, b = last[p['id']], first[q['id']]
    if b <= a: cuts.append((a + b) / 2); continue
    i0, i1 = int(a * SR), max(int(a * SR) + 1, int(b * SR))
    cuts.append((i0 + int(np.argmin(env[i0:i1]))) / SR)
cuts.append(min(len(A) / SR, last[S[-1]['id']] + 0.3))
# 3) yerleştirme
DUR = 489.6; N = int(DUR * SR); out = np.zeros(N, np.float32)
thr = 0.02 * env.max(); cur = 0.0; rep = []; fadeN = int(0.008 * SR)
for k, s in enumerate(S):
    x = A[int(cuts[k] * SR):int(cuts[k + 1] * SR)].copy()
    e = env[int(cuts[k] * SR):int(cuts[k + 1] * SR)]
    on = np.where(e > thr)[0]
    if len(on): x = x[max(0, on[0] - int(.03 * SR)):min(len(x), on[-1] + int(.08 * SR))]
    nxt = S[k + 1]['start'] if k + 1 < len(S) else DUR - 0.3
    t = max(s['start'], cur + 0.12)
    avail = nxt - 0.08 - t; L = len(x) / SR; f = 1.0
    if L > avail and avail > 0.2: f = min(1.12, L / avail); x = tempo(x, f); L = len(x) / SR
    x[:fadeN] *= np.linspace(0, 1, fadeN); x[-fadeN:] *= np.linspace(1, 0, fadeN)
    i = int(t * SR); out[i:i + len(x)] += x[:max(0, N - i)]
    cur = t + L; rep.append(dict(id=s['id'], tr=s['start'], at=round(t, 2), late=round(t - s['start'], 2), speed=round(f, 3), over=round(max(0, cur - nxt), 2)))
# 4) seviye + karışım (orijinal mix.py ile aynı oranlar: stemler orijinal sesin seviyesine göre kayıtlı)
tr = load(story / 'voice' / 'voice.wav'); out *= rms(tr) / rms(out)
mus, sfx = load(story / 'audio' / 'music.wav')[:N], load(story / 'audio' / 'sfx.wav')[:N]
# müzik orijinal sese göre kısılmıştı; dub sesine göre ek hafif ducking
ve = np.sqrt(np.convolve(out ** 2, np.ones(2400) / 2400, mode='same'))
act = np.convolve((ve > .02).astype(float), np.ones(12000) / 12000, mode='same')
mix = out + mus[:N] * (1 - .15 * np.clip(act, 0, 1)) + sfx[:N]
fl = int(.3 * SR); mix[-fl:] *= np.linspace(1, 0, fl)
save(outp + '_voice.wav', out)
save(outp + '_premix.wav', mix / max(1e-6, np.abs(mix).max()) * .7)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', outp + '_premix.wav', '-af', 'loudnorm=I=-14:TP=-2.3:LRA=11,aresample=48000', outp + '.wav'], check=True)
json.dump(rep, open(outp + '_report.json', 'w'), indent=0)
late = [r for r in rep if r['late'] > 0.05]; sp = [r for r in rep if r['speed'] > 1.0]; ov = [r for r in rep if r['over'] > 0]
print(f'OK {len(rep)} cümle · geciken {len(late)} (maks {max([r["late"] for r in rep]):.2f} sn) · hızlandırılan {len(sp)} (maks x{max([r["speed"] for r in rep]):.3f}) · sonrakine taşan {len(ov)}')

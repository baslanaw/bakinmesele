# bolum_birlestir.py — merge per-chapter voice takes of a long story into one timeline.
#   python tools/bolum_birlestir.py stories/<slug>
# Reads chapters.json (chapters[].id, chapter_gap_sec) and voice/<id>.wav + voice/<id>_words.json
# (chapter-local times). Writes voice/voice.wav (chapters joined with a silent gap after each one but
# the last), voice/words.json (global times) and rewrites start/end of every chapter in chapters.json
# (span = take length + gap). Run tools/zarf.py on voice/voice.wav afterwards.
import sys, json, subprocess, os
import numpy as np

SR = 48000
sd = sys.argv[1]
cj_path = os.path.join(sd, 'chapters.json')
cj = json.load(open(cj_path, encoding='utf-8'))
chapters = cj['chapters'] if isinstance(cj, dict) else cj
gap = float(cj.get('chapter_gap_sec', 1.2)) if isinstance(cj, dict) else 1.2

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

parts, words, t = [], [], 0.0
for i, ch in enumerate(chapters):
    y = load(os.path.join(sd, 'voice', f"{ch['id']}.wav"))
    dur = len(y) / SR
    last = i == len(chapters) - 1
    span = dur + (0.0 if last else gap)
    for w in json.load(open(os.path.join(sd, 'voice', f"{ch['id']}_words.json"), encoding='utf-8'))['words']:
        words.append({**w, 'start': round(w['start'] + t, 3), 'end': round(w['end'] + t, 3)})
    ch['start'], ch['end'] = round(t, 3), round(t + span, 3)
    parts.append(y)
    if not last:
        parts.append(np.zeros(int(gap * SR), np.float32))
    t += span

out = np.concatenate(parts)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-c:a', 'pcm_s16le', os.path.join(sd, 'voice', 'voice.wav')], input=out.tobytes(), check=True)
json.dump({'words': words, 'duration': round(t, 3)},open(os.path.join(sd, 'voice', 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(cj, open(cj_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
for ch in chapters:
    print(f"{ch['id']}: {ch['start']:8.3f} -> {ch['end']:8.3f}  ({ch['end'] - ch['start']:.2f} s)")
print(f'total {t:.2f} s, {len(words)} words')

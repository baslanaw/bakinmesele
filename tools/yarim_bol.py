# yarim_bol.py — split a multi-chapter narration take into per-chapter voice files (voice/<id>.wav + <id>_words.json).
#   python tools/yarim_bol.py <take.wav> <take_words.json> <story_dir> <id1,id2,id3> <texts.json> <first_chapter_index>
# texts.json = list of the chapter texts (plain, no tags) in chapter order; first_chapter_index = index of id1 in it.
# Chapters are cut in the middle of the silence between the last word of one chapter and the first word of the next.
import sys, json, os, subprocess
import numpy as np
wav, wj, sd, ids, tj, first = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(','), sys.argv[5], int(sys.argv[6])
SR = 48000
texts = json.load(open(tj, encoding='utf-8'))
W = json.load(open(wj, encoding='utf-8'))['words']
counts = [len(texts[first + k].split()) for k in range(len(ids))]
assert sum(counts) == len(W), (sum(counts), len(W))
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, np.float32)
n = 0
for k, cid in enumerate(ids):
    ws = W[n:n + counts[k]]; n += counts[k]
    a = 0.0 if k == 0 else (W[n - counts[k] - 1]['end'] + ws[0]['start']) / 2
    b = len(y) / SR if k == len(ids) - 1 else (ws[-1]['end'] + W[n]['start']) / 2
    seg = y[int(a * SR):int(b * SR)]
    out = os.path.join(sd, 'voice', cid + '.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', out],
                   input=seg.tobytes(), check=True)
    loc = [{**w, 'start': round(w['start'] - a, 3), 'end': round(w['end'] - a, 3)} for w in ws]
    json.dump({'words': loc, 'duration': round(len(seg) / SR, 3)}, open(os.path.join(sd, 'voice', cid + '_words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(cid, round(a, 2), '->', round(b, 2), len(ws), 'words')

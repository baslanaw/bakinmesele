# zaman_esle.py — build the per-chapter time warp [newLocal, oldLocal] between an old and a new narration of the same text.
#   python tools/zaman_esle.py <story_dir> <old_voice_dir>
# The chapter code (shots, props, clocks) was timed against the OLD voice; chapter_host.js feeds it old-voice time computed
# from the new time through chapters[].warp, so every visual stays pinned to the same words.
import sys, json, os, re, difflib
sd, old = sys.argv[1], sys.argv[2]
cp = os.path.join(sd, 'chapters.json')
cj = json.load(open(cp, encoding='utf-8'))
chs = cj['chapters'] if isinstance(cj, dict) else cj
def norm(w): return re.sub(r"[^\wçğıöşüâîû]", '', w.lower().replace('İ', 'i').replace('I', 'ı'))
for ch in chs:
    cid = ch['id']
    nw = json.load(open(os.path.join(sd, 'voice', f'{cid}_words.json'), encoding='utf-8'))
    ow = json.load(open(os.path.join(old, f'{cid}_words.json'), encoding='utf-8'))
    N, O = nw['words'], ow['words']
    A, B = [norm(w['word']) for w in N], [norm(w['word']) for w in O]
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    pairs = [(0.0, 0.0)]
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): pairs.append((N[i1 + k]['start'], O[j1 + k]['start']))
    pairs.append((nw['duration'], ow['duration']))
    out = [pairs[0]]
    for n, o in pairs[1:]:                      # keep strictly increasing in both
        if n > out[-1][0] + 0.02 and o > out[-1][1] + 0.02: out.append((n, o))
    ch['warp'] = [[round(n, 3), round(o, 3)] for n, o in out]
    print(cid, len(N), len(O), 'anchors', len(out), 'dur new/old', nw['duration'], ow['duration'])
json.dump(cj, open(cp, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

"""Режет одну запись ElevenLabs на N фраз.
usage: split.py in.mp3 texts.json outprefix
Паузы находятся через silencedetect. Какие паузы — границы фраз, решает
выравнивание (динамическое программирование) по ожидаемой длине каждой фразы:
так внутренняя пауза («Hello! … I would like…») не режет фразу пополам."""
import subprocess, sys, re, json
src, texts_path, pref = sys.argv[1], sys.argv[2], sys.argv[3]
texts = json.load(open(texts_path))
N = len(texts)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).decode())
out = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-40dB:d=0.35', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
sil = list(zip(st, en + [dur] * (len(st) - len(en))))
segs, t = [], 0.0
for s, e in sil:
    if s - t > 0.08: segs.append((t, s))
    t = e
if dur - t > 0.08: segs.append((t, dur))
M = len(segs)
speech = sum(b - a for a, b in segs)
chars = [max(2, len(x)) for x in texts]
rate = speech / sum(chars)
INF = float('inf')
K = 6  # не больше 6 кусков на фразу
# dp[i][j]: лучшая цена, если первые i фраз заняли первые j кусков
dp = [[INF] * (M + 1) for _ in range(N + 1)]; bk = [[None] * (M + 1) for _ in range(N + 1)]
dp[0][0] = 0
for i in range(1, N + 1):
    exp = chars[i - 1] * rate
    for j in range(1, M + 1):
        for k in range(1, K + 1):
            a = j - k
            if a < 0 or dp[i - 1][a] == INF: continue
            sp = sum(segs[x][1] - segs[x][0] for x in range(a, j))
            gaps = [segs[x + 1][0] - segs[x][1] for x in range(a, j - 1)]
            c = (sp - exp) ** 2 / (exp + 0.3) + sum(0.6 * g for g in gaps)
            if dp[i - 1][a] + c < dp[i][j]: dp[i][j] = dp[i - 1][a] + c; bk[i][j] = a
if dp[N][M] == INF:
    print(json.dumps({'ok': False, 'segments': M, 'items': N})); sys.exit(1)
groups, j = [], M
for i in range(N, 0, -1):
    a = bk[i][j]; groups.append((a, j)); j = a
groups.reverse()
res = []
for i, (a, b) in enumerate(groups):
    s0, s1 = max(0, segs[a][0] - 0.06), min(dur, segs[b - 1][1] + 0.12)
    fn = f'{pref}_{i:02d}.mp3'
    # внутренние паузы длиннее 0.45 с сжимаем до 0.3 с
    af = 'silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-42dB:stop_silence=0.3,afade=t=in:d=0.015,apad=pad_dur=0.08'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', f'{s0:.3f}', '-to', f'{s1:.3f}', '-i', src, '-af', af, '-ac', '1', '-ar', '44100', '-b:a', '64k', fn], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]).decode())
    res.append({'text': texts[i], 'pieces': b - a, 'dur': round(d, 2), 'exp': round(chars[i] * rate, 2)})
print(json.dumps({'ok': True, 'segments': M, 'cost': round(dp[N][M], 2), 'items': res}, ensure_ascii=False))

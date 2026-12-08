"""Режет записи ElevenLabs на отдельные фразы и пишет public/voice/<lang>/<id>.mp3
и src/lib/voiceClips.json (текст → id).

Записи (по одной на скрипт batch_*.txt) кладутся в voice-src/raw/:
  en_a.mp3 (карточки, библиотека, жанры, книги), en_b.mp3 (истории), ru_all.mp3, kk_all.mp3
Запуск из корня проекта: python3 voice-src/build_voice.py
Голоса (eleven_v3): en Nichalia Schwartz, ru Alisa, kk Azhar.
"""
import json, subprocess, sys, os, shutil, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VS = os.path.join(ROOT, 'voice-src')
EN_TITLES = {k.rstrip('.'): v.rstrip('.') for k, v in json.load(open(os.path.join(VS, 'en_titles.json'))).items()}
items = json.loads(subprocess.check_output(['node', os.path.join(VS, 'items.mjs')], cwd=VS))
plan = {'en': [('en_a', items['en']['a']), ('en_b', items['en']['b'])],
        'ru': [('ru_all', items['ru']['a'] + items['ru']['b'])],
        'kk': [('kk_all', items['kk']['a'] + items['kk']['b'])]}
manifest, report = {}, {}
for lang, parts in plan.items():
    out = os.path.join(ROOT, 'public', 'voice', lang)
    tmp = os.path.join('/tmp', 'qalai-voice', lang)
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    m = {}
    for name, lst in parts:
        raw = os.path.join(VS, 'raw', name + '.mp3')
        if not os.path.exists(raw):
            print('нет записи', raw); continue
        tj = os.path.join(tmp, name + '.json')
        # что реально звучит в записи: в английской — английские названия книг
        spoken = [EN_TITLES.get(it['text'], it['text']) if lang == 'en' else it['text'] for it in lst]
        json.dump(spoken, open(tj, 'w'), ensure_ascii=False)
        r = subprocess.run([sys.executable, os.path.join(VS, 'split.py'), raw, tj, os.path.join(tmp, name)], capture_output=True, text=True)
        res = json.loads(r.stdout.strip().splitlines()[-1])
        report[name] = res
        if not res['ok']:
            print('не удалось разрезать', name, res); continue
        for i, it in enumerate(lst):
            fid = it['key'].replace(':', '-')
            os.makedirs(out, exist_ok=True)
            shutil.copy(os.path.join(tmp, f'{name}_{i:02d}.mp3'), os.path.join(out, fid + '.mp3'))
            m[it['text']] = fid
    if m: manifest[lang] = m
json.dump(manifest, open(os.path.join(ROOT, 'src', 'lib', 'voiceClips.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(report, open('/tmp/qalai-voice/report.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: (v['ok'], v.get('segments'), len(v.get('items', [])), v.get('cost')) for k, v in report.items()}))

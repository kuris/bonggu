#!/usr/bin/env python3
"""Render a YuE score saved after GPU synthesis failed, using Night Harbor's ANE path."""
import json, os, subprocess, sys
from pathlib import Path
from generate_music import convert_to_ogg

ROOT=Path(__file__).resolve().parents[1]
WORKER='/Users/mywellplus_release/Library/Application Support/YuE Studio/src/tools/yue2_worker.py'
PYTHON='/Users/mywellplus_release/Library/Application Support/YuE Studio/env/bin/python'
song=Path(sys.argv[1]).resolve()
dest=ROOT/'public/assets/music/title.ogg'
env=os.environ.copy()
env['YUE2_OUTPUT_DIR']=str(ROOT/'tools/yue_out')
env['HF_HUB_OFFLINE']='1'
proc=subprocess.Popen([PYTHON,'-u',WORKER],stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                      stderr=subprocess.STDOUT,text=True,env=env,bufsize=1)
try:
    for line in proc.stdout:
        print(line.rstrip(),flush=True)
        try: event=json.loads(line)
        except json.JSONDecodeError:continue
        if event.get('event')=='ready':break
    proc.stdin.write(json.dumps({'cmd':'render','path':str(song),'quality':'draft',
                                 'draft_steps':8,'engines':'gpu+ane'})+'\n')
    proc.stdin.flush()
    for line in proc.stdout:
        print(line.rstrip(),flush=True)
        try:event=json.loads(line)
        except json.JSONDecodeError:continue
        if event.get('event')=='idle':break
    audio=song/'audio.flac'
    if not audio.exists():raise RuntimeError('YuE render produced no audio')
    convert_to_ogg(audio,dest)
    print(f'[OK] {dest}',flush=True)
finally:
    if proc.poll() is None:
        proc.stdin.write(json.dumps({'cmd':'quit'})+'\n')
        proc.stdin.flush()
        proc.wait(timeout=30)

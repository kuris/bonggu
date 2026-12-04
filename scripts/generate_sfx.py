#!/usr/bin/env python3
"""Original 1988 station effects, using the Night Series tone/noise layering and ffmpeg finish."""
import math
import random
import struct
import subprocess
from pathlib import Path

RATE = 24000
OUT = Path(__file__).resolve().parents[1] / 'public/assets/sfx'
OUT.mkdir(parents=True, exist_ok=True)
rng = random.Random(1988)

def tone(f, t): return math.sin(2 * math.pi * f * t)
def env(t, start, length):
    if t < start or t >= start + length: return 0
    v = (t-start)/length
    return min(1, v*25) * (1-v)**2

def render(name, duration, fn, gain=1):
    pcm = bytearray()
    for n in range(round(duration*RATE)):
        v = max(-1, min(1, fn(n/RATE)*gain))
        pcm.extend(struct.pack('<h', round(v*32767)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(RATE),
                    '-ac','1','-i','pipe:0','-af','highpass=f=55,loudnorm=I=-18:TP=-2:LRA=7',
                    '-ac','2','-c:a','vorbis','-strict','-2','-q:a','4',str(OUT / f'{name}.ogg')],
                   input=pcm,check=True)

render('click', .085,
       lambda t: .27*(tone(720-390*t/.085,t)+.24*tone(1240,t))*math.exp(-57*t))

# A brief shoe impact followed by loose dry earth; game schedules each step at 250 ms.
render('footsteps', .20,
       lambda t: .23*tone(105,t)*math.exp(-38*t)
       + .16*(rng.random()*2-1)*env(t,.01,.11)
       + .07*(rng.random()*2-1)*env(t,.075,.11))

# Ticket and map share a paper pickup with a restrained, playful inventory chime.
render('item_get', .43,
       lambda t: .11*(rng.random()*2-1)*env(t,0,.17)
       + .13*tone(523.25,t)*env(t,.10,.24)
       + .11*tone(783.99,t)*env(t,.18,.24)
       + .05*tone(1046.5,t)*env(t,.26,.16))

# Distant two-tone train whistle, with a soft delayed echo and a long fade.
def whistle(t):
    swell = math.sin(math.pi * min(1,t/2.5))**2 if t < 2.5 else 0
    primary = (.17*tone(203-7*t,t)+.07*tone(305-9*t,t))*swell
    echo_t = t-.42
    echo = (.065*tone(203-7*echo_t,echo_t)+.025*tone(305-9*echo_t,echo_t))*env(t,.42,2.75)
    return primary + echo + .025*(rng.random()*2-1)*env(t,.10,2.8)
render('train', 3.2, whistle)

for path in sorted(OUT.glob('*.ogg')):
    print(path.relative_to(OUT.parent.parent), path.stat().st_size)

"""Synthesize short original placeholder audio loops and effects."""
import math
from pathlib import Path
from random import Random
import struct
import subprocess

out = Path(__file__).resolve().parents[1] / 'public/assets/fallback'
hz = 22050
rng = Random(77)
def tone(f,t):
    return math.sin(2*math.pi*f*t)
def encode(name,length,generator):
    samples=bytearray()
    for offset in range(round(length*hz)):
        t=offset/hz
        samples.extend(struct.pack('<h',round(28000*max(-1,min(1,generator(t))))))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(hz),'-ac','1','-i','pipe:0','-c:a','libvorbis','-q:a','2',str(out/(name+'.ogg'))],input=samples,check=True)
def song(notes,basses,tempo):
    def sample(t):
        step=int(t/tempo)
        dt=t-step*tempo
        note=notes[step%len(notes)]
        bass=basses[(step//4)%len(basses)]
        high=(tone(note,dt)+.2*tone(note*2,dt))*math.exp(-4*dt)*min(1,dt*70) if note else 0
        root=tone(bass,t)*(.5-.5*math.cos(math.pi*t/(tempo*2)))
        return .18*high+.07*root
    return sample
encode('title',12,song([392,0,293.66,329.63,349.23,0,261.63,293.66,329.63,0,246.94,261.63,293.66,0,220,0],[98,87.31,82.41,73.42],.75))
encode('station',16,song([293.66,0,349.23,0,261.63,0,329.63,0,246.94,0,293.66,0,220,0,0,0],[73.42,65.41,61.73,55],1))
encode('click',.07,lambda t:.16*tone(430,t)*math.exp(-62*t))
encode('footsteps',.12,lambda t:.12*(rng.random()*2-1)*math.exp(-35*t))
encode('item_get',.36,lambda t:.22*tone(523.25 if t < .13 else 783.99,t)*math.exp(-10*(t% .13))*min(1,t*200))
encode('train',1.45,lambda t:.23*(tone(210-t*16,t)+.38*tone(316-t*18,t))*math.sin(math.pi*t/1.45)**2)

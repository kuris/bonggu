#!/usr/bin/env python3
"""Original era-inspired loops for BONGGU 77.

Each loop is an original composition.  The presets parody period texture and
arrangement conventions without quoting a recognizable melody.
"""
from pathlib import Path
import subprocess
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/music'
OUT.mkdir(parents=True,exist_ok=True)
SR=32000
NAMES={'C':0,'C#':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def hz(note):
    if note=='-':return 0
    name=note[:-1]; octave=int(note[-1])
    midi=(octave+1)*12+NAMES[name]
    return 440*2**((midi-69)/12)
def voice(freq,t,kind):
    if kind=='fm':
        return np.sin(2*np.pi*freq*t+1.6*np.sin(2*np.pi*freq*2*t))*.78 + np.sin(2*np.pi*freq*2*t)*.15
    if kind=='bell':
        return np.sin(2*np.pi*freq*t)+.27*np.sin(2*np.pi*freq*2.01*t)+.11*np.sin(2*np.pi*freq*3.98*t)
    if kind=='pad':
        return .65*np.sin(2*np.pi*freq*t)+.23*np.sin(2*np.pi*freq*1.003*t)+.12*np.sin(2*np.pi*freq*2*t)
    if kind=='bass':
        return np.sin(2*np.pi*freq*t)+.22*np.sin(2*np.pi*freq*2*t)
    return np.sin(2*np.pi*freq*t)
def add(buf,note,start,dur,volume,kind,period):
    f=hz(note)
    if not f:return
    count=round(dur*SR)
    t=np.arange(count,dtype=np.float32)/SR
    attack=np.minimum(1,t/.012)
    release=np.minimum(1,(dur-t)/(.12 if kind!='pad' else .36))
    decay=np.exp(-t*(1.7 if kind in ('bell','fm') else .3))
    shape=np.maximum(0,attack*release)*decay
    sig=(voice(f,t,kind)*shape*volume).astype(np.float32)
    start_sample=round(start*SR)
    for offset in (start_sample-round(period*SR),start_sample,start_sample+round(period*SR)):
        lo=max(0,offset);hi=min(len(buf),offset+count)
        if hi>lo:buf[lo:hi]+=sig[lo-offset:hi-offset]
def render(name,tempo,melody,chords,bass,mode='title',style='fm'):
    beat=60/tempo;period=len(chords)*4*beat
    n=round(period*SR)
    left=np.zeros(n,dtype=np.float32)
    right=np.zeros(n,dtype=np.float32)
    for bar,chord in enumerate(chords):
        for note in chord:
            add(left,note,bar*4*beat,4*beat,.038 if mode=='station' else .027,'pad',period)
        add(left,bass[bar],bar*4*beat,3.4*beat,.09 if mode=='station' else .10,'bass',period)
        if mode=='title':
            for step in range(8):
                arp_kind = 'fm' if style in ('arcade', 'stadium', 'office') else 'bell'
                add(right,chord[step%len(chord)],(bar*4+step*.5)*beat,.35*beat,.026,arp_kind,period)
    for step,note in enumerate(melody):
        if note=='-':continue
        start=step*.5*beat
        melody_kind = 'fm' if style in ('arcade', 'stadium', 'office') else ('bell' if mode != 'title' else 'fm')
        add(left,note,start,.43*beat,.12 if mode=='title' else .085,melody_kind,period)
        add(right,note,start+.012,.41*beat,.085 if mode=='title' else .063,melody_kind,period)
    # Small era-signature pulses: drum-machine ticks for the late 90s/2000s,
    # gated noise for the 1988/1992 game-console palette, and soft wood hits
    # for the railway and reflective tracks.
    if style in ('arcade', 'office', 'stadium'):
        rng = np.random.default_rng(77100 + len(name))
        for bar in range(len(chords)):
            for beat_index in range(4):
                start = round((bar * 4 + beat_index) * beat * SR)
                length = round(.045 * SR)
                indices = (np.arange(length) + start) % n
                env = np.exp(-np.arange(length) / SR * 72)
                click = rng.standard_normal(length).astype(np.float32) * env
                strength = .009 if beat_index % 2 else .015
                left[indices] += click * strength
                right[indices] += click * strength * .82
    elif style in ('rail', 'memory'):
        for bar in range(len(chords)):
            start = round((bar * 4 + 3.5) * beat * SR)
            length = round(.08 * SR)
            indices = (np.arange(length) + start) % n
            env = np.exp(-np.arange(length) / SR * 36)
            wood = np.sin(2 * np.pi * 160 * np.arange(length) / SR) * env
            left[indices] += wood * .010
            right[indices] += wood * .007
    # Repeating stereo slap and room reflections use wraparound, preserving the loop boundary.
    left+=np.roll(right,round(.11*SR))*.19
    right+=np.roll(left,round(.17*SR))*.16
    if mode=='title':
        rng=np.random.default_rng(7700+len(name))
        noise=rng.standard_normal(n,dtype=np.float32)
        for bar in range(len(chords)):
            for beat_index in range(4):
                start=round((bar*4+beat_index)*beat*SR); length=round(.07*SR)
                indices=(np.arange(length)+start)%n
                env=np.exp(-np.arange(length)/SR*42)
                left[indices]+=noise[indices]*env*(.012 if beat_index%2 else .025)
                right[indices]+=noise[indices]*env*(.015 if beat_index%2 else .020)
    audio=np.stack((left,right),axis=1)
    audio=np.tanh(audio*1.9)
    audio*=.78/max(.8,float(np.max(np.abs(audio))))
    output=OUT/f'{name}.ogg'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2',
                    '-i','pipe:0','-af','loudnorm=I=-18:TP=-1.5:LRA=9',
                    '-c:a','vorbis','-strict','-2','-q:a','5',str(output)],
                   input=audio.astype('<f4').tobytes(),check=True)
    print(output.relative_to(ROOT),f'{period:.1f}s')

title_chords=[('C4','E4','G4'),('Ab3','C4','Eb4'),('F3','A3','C4'),('G3','B3','D4'),
              ('C4','E4','G4'),('Ab3','C4','Eb4'),('D3','F3','A3'),('G3','B3','D4')]
title_melody=['G5','-','E5','G5','C6','-','B5','G5','Ab5','-','G5','Eb5','C5','-','Eb5','G5',
              'A5','-','G5','F5','E5','-','D5','C5','D5','-','F5','A5','G5','-','-','-',
              'G5','-','E5','G5','C6','-','D6','C6','B5','-','G5','Eb5','C5','-','Eb5','G5',
              'A5','-','C6','A5','F5','-','A5','G5','B5','-','D6','B5','C6','-','-','-']
render('title',118,title_melody,title_chords,['C2','Ab1','F1','G1','C2','Ab1','D2','G1'],'title','arcade')

station_chords=[('A3','C4','E4'),('F3','A3','C4'),('D3','F3','A3'),('E3','G3','B3'),
                ('A3','C4','E4'),('G3','B3','D4'),('F3','A3','C4'),('E3','G3','B3')]
station_melody=['E5','-','-','C5','A4','-','-','-','C5','-','-','A4','F4','-','-','-',
                'D5','-','C5','-','A4','-','-','-','B4','-','-','G4','E4','-','-','-',
                'C5','-','-','E5','A4','-','-','-','B4','-','G4','-','D5','-','-','-',
                'C5','-','A4','-','F4','-','-','-','B4','-','G4','-','E4','-','-','-']
render('station',78,station_melody,station_chords,['A2','F2','D2','E2','A2','G2','F2','E2'],'station','rail')

variants=[
 ('ep02',126,['E5','G5','A5','C6','A5','G5','E5','-']*8,[('A3','C4','E4'),('G3','B3','D4'),('F3','A3','C4'),('E3','G3','B3')]*2,['A2','G2','F2','E2']*2,'arcade'),
 ('ep03',96,['C5','-','E5','G5','E5','-','D5','-']*8,[('C4','E4','G4'),('A3','C4','E4'),('F3','A3','C4'),('G3','B3','D4')]*2,['C2','A1','F1','G1']*2,'school'),
 ('ep04',84,['A4','C5','E5','-','C5','A4','G4','-']*8,station_chords,['A2','F2','D2','E2']*2,'citypop'),
 ('ep05',88,['E4','-','G4','B4','-','G4','E4','-']*8,[('E3','G3','B3'),('C3','E3','G3'),('D3','F3','A3'),('B2','D3','F3')]*2,['E2','C2','D2','B1']*2,'night'),
 ('ep06',124,['G5','G5','A5','C6','A5','G5','E5','-']*8,[('C4','E4','G4'),('F3','A3','C4'),('G3','B3','D4'),('C4','E4','G4')]*2,['C2','F2','G2','C2']*2,'stadium'),
 ('ep07',94,['D5','-','F5','A5','-','F5','D5','-']*8,[('D3','F3','A3'),('Bb3','D4','F4'),('G3','Bb3','D4'),('A3','C4','E4')]*2,['D2','Bb1','G1','A1']*2,'office'),
 ('ep08',104,['E5','G5','A5','-','G5','E5','D5','-']*8,[('F3','A3','C4'),('C4','E4','G4'),('D3','F3','A3'),('G3','B3','D4')]*2,['F2','C2','D2','G2']*2,'wedding'),
 ('ep09',82,['E5','-','C5','A4','-','C5','E5','-']*8,station_chords,['A2','F2','D2','E2']*2,'memory'),
]
for name,tempo,melody,chords,bass,style in variants:
    render(name,tempo,melody,chords,bass,'station' if name in ('ep04','ep05','ep07','ep09') else 'title',style)

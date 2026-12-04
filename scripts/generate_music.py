#!/usr/bin/env python3
"""YuE Studio music via the Night Hospital worker, encoded for Bonggu's OGG paths."""
import importlib.util
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'nighthospital' / 'tools' / 'generate_music.py'
spec = importlib.util.spec_from_file_location('night_series_yue', SOURCE)
pipeline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pipeline)
pipeline.ROOT = ROOT
pipeline.TRACKS = [
    {'id':'title', 'out':'public/assets/music/title.ogg', 'seed':19880917,
     'style':'original instrumental opening theme for a 1990s PC VGA Korean comic mystery adventure game set in 1988, bright FM synthesizer melody, playful plucked bass, warm electric piano and chiptune arpeggio, gentle offbeat rhythm, wistful minor-key turn suggesting a strange midnight train, concise catchy theme, no vocals, no speech, no known game melody'},
    {'id':'station', 'out':'public/assets/music/station.ogg', 'seed':19880918,
     'style':'original instrumental ambient loop for a 1988 Korean rural railway station at violet-orange sunset, lonely electric piano, soft FM synth pads, sparse wooden percussion, distant rail rhythm, bittersweet melody with subtle uncanny harmonic tension, slow and restrained 1990s VGA adventure game atmosphere, stable pulse and no dramatic ending, no vocals, no speech, no known game melody'},
]

def convert_to_ogg(src: Path, dst: Path):
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.name == 'station.ogg':
        # The bridge ends on the exact sample region where the body begins.
        filt = ('[0:a]atrim=start=2:end=34,asetpts=PTS-STARTPTS[body];'
                '[0:a]atrim=start=34:end=36,asetpts=PTS-STARTPTS[tail];'
                '[0:a]atrim=start=0:end=2,asetpts=PTS-STARTPTS[head];'
                '[tail][head]acrossfade=d=2:c1=tri:c2=tri[bridge];'
                '[body][bridge]concat=n=2:v=0:a=1,loudnorm=I=-18:TP=-1.5:LRA=11[out]')
        cmd = ['ffmpeg','-y','-i',str(src),'-filter_complex',filt,'-map','[out]',
               '-ar','44100','-ac','2','-c:a','vorbis','-strict','-2','-q:a','5',str(dst)]
    else:
        cmd = ['ffmpeg','-y','-i',str(src),'-t','36',
               '-af','afade=t=in:st=0:d=0.8,afade=t=out:st=34:d=2,loudnorm=I=-16:TP=-1.5:LRA=11',
               '-ar','44100','-ac','2','-c:a','vorbis','-strict','-2','-q:a','5',str(dst)]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

pipeline.convert_to_mp3 = convert_to_ogg
if __name__ == '__main__':
    pipeline.main()

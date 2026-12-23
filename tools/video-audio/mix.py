"""Cut narration, design transitions and mix the licensed 112 BPM recording."""
from pathlib import Path
import argparse
import hashlib
import json
import math
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal, ndimage
import pyloudnorm as pyln

rate = 48000
fps = 30
beat = 60 / 112
bar = 4 * beat
meter = pyln.Meter(rate)
song_sha = 'ef16130e5db7ce0f95be0c4a01788436154a216eeb90db0d30899bd98e4c501c'
spot_cuts = [0, 8.57143, 19.28571, 30., 38.57143, 51.42857]
spot_beds = [1.02, 9.12, 20.06, 30.54, 39.11, 51.75]
signature = [2.80, 4.36, 6.64, 8.57, 13.83, 17.18, 19.29, 21.43, 24.64, 27.86,
             30, 32.14, 33.78, 38.57, 42.87, 47.14, 51.43, 55.71]

def frame(t):
    return round(t * fps)

def samples(t):
    return round(t * rate)

def gain(db):
    return 10 ** (db / 20)

def filtered(x, freq, kind, order=2):
    return signal.sosfilt(signal.butter(order, freq, btype=kind, fs=rate, output='sos'), x, axis=0).astype('f')

def level(x, lufs):
    loud = meter.integrated_loudness(x)
    if not np.isfinite(loud):
        raise ValueError('Missing audio')
    return x * np.float32(gain(lufs - loud))

def ramp(x,start=.01,end=.02):
    a,b = samples(start),samples(end)
    x[:a] *= np.linspace(0,1,a)
    x[-b:] *= np.linspace(1,0,b)
    return x

def voice(path,first):
    buf,sr = sf.read(path, dtype='float32')
    assert sr == 24000 and buf.ndim == 1
    if first and hashlib.sha256(path.read_bytes()).hexdigest()=='9fbb6f87a629d79020063fb5ac067403292a1fa2631dbcc01aca772c01a5fee5':
        buf = buf[round(1.22 * sr):]  # Remove the opening intake of breath on the original host take.
    size = sr // 100
    peaks = np.abs(buf[:len(buf)//size*size]).reshape(-1,size).max(1)
    voiced = np.flatnonzero(peaks > .009)
    if not len(voiced):
        raise ValueError('Silent voice take')
    lo,hi = max(0,voiced[0]-7)*size,(voiced[-1]+12)*size
    x = signal.resample_poly(buf[lo:hi],2,1)
    x = filtered(x,68,'highpass')
    x -= .105 * filtered(x,[185,356],'bandpass')
    x += .07 * filtered(x,[2100,4120],'bandpass')
    x = level(x, -19)
    # Broadband compression has a 25 ms lookahead and a gentle knee.
    rms = np.sqrt(np.maximum(0,ndimage.uniform_filter1d(x*x, samples(.062))))
    x *= np.minimum(1, (gain(-17) / (rms+.0001)) ** .47)
    return ramp(level(x,-18),.005,.009)

def recording(filename):
    raw=Path(filename).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=song_sha:
        raise ValueError('Use the cited Port of Spain Carnival Flow recording, 330709')
    data=subprocess.check_output(['ffmpeg','-v','error','-i',str(filename),'-ar',str(rate),'-ac','2','-f','f32le','pipe:1'])
    return np.frombuffer(data,dtype='<f4').reshape(-1,2)

def arrangement(number, bars):
    if number==1: return [(0,16),(28,12)]
    # Use whole four-bar phrases. The recording ends with a natural band stop.
    intro = [0,4,12,0,20,4,0,12][number-2]
    cuts = []
    left = bars-8
    for pos in [intro, 20, 4, 24, 0, 8]:
        if left<=0: break
        n=min(32-pos,left)
        if n:
            cuts.append((pos,n))
            left-=n
    assert left==0
    return cuts+[(32,8)]

def bed(original, number, bars, length):
    track = np.zeros((length,2),dtype='f')
    cursor=0
    fade=samples(.035)
    for offset, count in arrangement(number,bars):
        dest=samples(cursor*bar)
        src=samples(offset*bar)
        count_samples=min(len(original)-src,length-dest,samples((cursor+count)*bar)-dest)
        if cursor:
            pre=min(fade,src)
            if pre:
                track[dest-pre:dest] = track[dest-pre:dest]*np.linspace(1,0,pre)[:,None]+original[src-pre:src]*np.linspace(0,1,pre)[:,None]
        track[dest:dest+count_samples]=original[src:src+count_samples]
        cursor+=count
    assert cursor==bars
    track=filtered(track,32,'highpass')
    # Carve out intelligibility without flattening the steel pans or bass.
    track -= .22*filtered(track,[950,4000],'bandpass')
    track[:600] *= np.linspace(0,1,600)[:,None]
    track[-samples(.135):] *= np.linspace(1,0,samples(.135))[:,None]
    return level(track,-17.8)

def fx(track,t,i,rng,heavy=False):
    # Air crossing the image, a short detent, then the low attack of the dial.
    n=samples(.92)
    x=np.arange(n)/rate-.265
    airy=filtered(rng.normal(size=n),[460,5300],'bandpass')
    low=filtered(rng.normal(size=n),[130,700],'bandpass')
    rush=(airy*.6+low*2.2)*np.exp(-((x+.035)/.098)**2)*(.052 if heavy else .034)
    pan=np.clip(.5+(-1)**i*3*x,.12,.88)
    z=np.maximum(x,0)
    strike=np.sin(np.pi*2*(48*z+2.35*(1-np.exp(-33*z))))*np.exp(-z*10)
    strike+=np.sin(np.pi*2*1220*z)*np.exp(-z*115)*.18
    strike*=(.124 if heavy else .052)
    left=samples(t)-samples(.265)
    y=np.column_stack((rush*np.sqrt(pan)+strike,rush*np.sqrt(1-pan)+strike))
    track[max(0,left):min(left+n,len(track))]+=y[max(0,-left):min(n,len(track)-left)]

def limit(track):
    # Smooth the peak envelope at 1 ms resolution. Both channels share the gain.
    block=rate//1000
    pad=(-len(track))%block
    x=np.pad(np.max(np.abs(track),axis=1),(0,pad))
    peaks=x.reshape(-1,block).max(1)
    env=ndimage.maximum_filter1d(peaks,39,origin=8)
    g=np.minimum(1,gain(-2.2)/np.maximum(env,.0001))
    g=ndimage.gaussian_filter1d(g,3.1)
    return track * np.interp(np.arange(len(track))/block,np.arange(len(g)),g).astype('f')[:,None]

def arrange(film,cache):
    spot=film['number']=='01'
    takes=[]
    cursor=0
    prev=-1
    for i,take in enumerate(film['takes']):
        audio=voice(cache/take['name'],spot and i==0)
        part=take['part']
        if spot:
            cut=spot_cuts[i]
            start=spot_beds[i]
        elif i==0:
            cut,start=0,1.05
        else:
            cut=math.ceil((cursor+(.47 if part!=prev else .095))/beat)*beat
            start=cut+(.5 if part!=prev else .2)
        end=start+len(audio)/rate
        if start<cursor:
            raise ValueError(f'Take {i+1} would overlap the previous line. Edit the trailer cues for these voices.')
        takes.append((dict(f=frame(cut),start=round(start,4),end=round(end,4),part=part),audio))
        cursor=end
        prev=part
    bars=28 if spot else math.ceil((cursor+4.34)/bar)
    if not spot and bars%2:bars+=1
    frames=frame(bars*bar)
    outro=frame(26*bar) if spot else frames-frame(bar*1.8)
    if outro/fps<=cursor:
        raise ValueError('Record a shorter take or move the final cut beyond the last word.')
    return takes,bars,frames,outro

def mix(directory,song,voice_only=False):
    folder=Path(directory)
    index=folder.name[:2]
    cache=folder.parent/'.cache'
    data=json.loads((cache/'voice'/(index+'.json')).read_text())
    output=cache/index
    output.mkdir(exist_ok=True)
    takes,bars,frames,outro=arrange(data,cache/'voice')
    length=frames*rate//fps
    mono=np.zeros(length,dtype='f')
    duck=np.zeros(length//480+1,dtype='f')
    for i,(entry,x) in enumerate(takes):
        a=samples(entry['start'])
        mono[a:a+len(x)]=x
        duck[max(0,round(entry['start']*100)-15):round(entry['end']*100)+11]=1
    obj=dict(number=index,title=data['title'],fps=fps,frames=frames,bars=bars,outro=outro,sections=data['parts'],takes=[e for e,_ in takes])
    (output/'timing.json').write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
    clean=level(mono,-17.)
    clean=limit(np.column_stack([clean,clean]))[:,0]
    sf.write(output/'narration.wav',clean,rate,subtype='PCM_24')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(output/'narration.wav'),'-c:a','libmp3lame','-b:a','160k',
       '-metadata','title='+data['title'],'-metadata','artist=Tutti Mission Control',str(folder/(folder.name+'.mp3'))],check=True)
    print(index,'frames',frames,'bars',bars,'duration',round(frames/fps,2),'last word',takes[-1][0]['end'],flush=True)
    if voice_only:return
    track=bed(song,int(index),bars,length)
    gate=ndimage.gaussian_filter1d(duck,16)
    env=np.interp(np.arange(length)/480,np.arange(len(duck)),gate).astype('f')
    track *= np.power(10,(-.4-11.8*env[:,None])/20)
    del env
    track += mono[:,None]
    rng=np.random.default_rng(80+int(index))
    edits=signature if index=='01' else [e['f']/fps for e,_ in takes[1:]] + [outro/fps]
    major={round(e['f']/fps,1) for j,(e,_) in enumerate(takes) if j and takes[j-1][0]['part']!=e['part']}
    for i,t in enumerate(edits):
        fx(track,t,i,rng,heavy=round(t,1) in major or i==len(edits)-1 or index=='01' and i%3==0)
    mixed=limit(level(track,-15.6))
    sf.write(output/'mix.wav',mixed,rate,subtype='PCM_24')
    print('Mix %.1f LUFS | sample peak %.2f dBFS'%(meter.integrated_loudness(mixed),20*np.log10(np.max(np.abs(mixed)))),flush=True)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('directories',nargs='+')
    ap.add_argument('--music')
    ap.add_argument('--voice-only',action='store_true')
    options=ap.parse_args()
    if not options.music and not options.voice_only:ap.error('Supply --music or --voice-only')
    source=recording(options.music) if not options.voice_only else None
    for directory in options.directories:mix(directory,source,options.voice_only)

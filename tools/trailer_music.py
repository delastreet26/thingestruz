# genera una pista chiptune propia (sin derechos): python3 trailer_music.py salida.wav segundos
import numpy as np, sys, wave
out=sys.argv[1]; dur=float(sys.argv[2]); sr=44100; bpm=148; spb=60/bpm
t=np.arange(int(sr*dur))/sr; mix=np.zeros_like(t)
def midi(n): return 440*2**((n-69)/12)
def sq(f,tt,duty=.5): return np.where((f*tt)%1<duty,1.0,-1.0)
def env(n,a=.004,r=.08):
    e=np.ones(n); na=int(a*sr); nr=min(int(r*sr),n)
    e[:na]=np.linspace(0,1,na); e[-nr:]*=np.linspace(1,0,nr); return e
prog=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]  # Am F C G
step=spb/4; nsteps=int(dur/step)
for i in range(nsteps):
    bar=(i//16)%4; root,chord=prog[bar]; t0=i*step; a=int(t0*sr); n=int(step*sr)
    if a+n>len(mix): break
    tt=np.arange(n)/sr
    # arpeggio (pulse 25%)
    note=chord[i%3]+12
    mix[a:a+n]+=.13*sq(midi(note),tt,.25)*env(n,r=.05)
    # bass on 8ths
    if i%2==0: mix[a:a+n]+=.2*sq(midi(root-12),tt,.5)*env(n,r=.09)
    # lead melody every 4 steps
    if i%4==0 and (i//16)>=1:
        m=[chord[(i//4)%3]+24,chord[((i//4)+1)%3]+24][(i//8)%2]; mix[a:a+n*2]+=.1*sq(midi(m),np.arange(min(n*2,len(mix)-a))/sr,.125)*env(min(n*2,len(mix)-a),r=.12)
    # kick on beats, hat on offbeats
    if i%4==0:
        k=np.sin(2*np.pi*(120*np.exp(-tt*28)*tt))*np.exp(-tt*14); mix[a:a+n]+=.45*k
    if i%4==2:
        h=np.random.uniform(-1,1,n)*np.exp(-tt*60); mix[a:a+n]+=.07*h
fade=int(sr*1.2); mix[-fade:]*=np.linspace(1,0,fade); mix=mix/np.max(np.abs(mix))*.8
w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()

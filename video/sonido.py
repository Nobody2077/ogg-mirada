# Percusión de madera, sintetizada: no usa audio de nadie.  py video/sonido.py salida.wav
import sys,wave
import numpy as np
R=44100; D=18.5; x=np.zeros(int(R*(D+1))); az=np.random.default_rng(7); PASO=60/112/2
def pon(t,s,v):
    i=int(t*R); s=s[:max(0,len(x)-i)]; x[i:i+len(s)]+=s*v
def t_(d): return np.arange(int(R*d))/R
def marimba(f,d=.45): t=t_(d); return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*30))*np.exp(-t*9)*np.minimum(1,t*900)
def tambor(): t=t_(.4); return np.sin(2*np.pi*(52*t+38*(1-np.exp(-t*26))/26*2.2))*np.exp(-t*10)
def palo(): t=t_(.09); return (np.sin(2*np.pi*1150*t)+.6*np.sin(2*np.pi*1730*t))*np.exp(-t*70)
def soplo(d=.35): n=az.normal(size=int(R*d)); n=np.convolve(n,np.ones(9)/9,'same'); return n*np.sin(np.linspace(0,np.pi,len(n)))**2
E=[0,3,5,7,10,12]; M=[0,None,2,None,3,2,None,0,None,4,None,3,2,None,1,None]; bajo=[0,0,-4,-2]
k=0
while k*PASO<17.6:
    t=k*PASO; c=(k//16)%4; b=220*2**(bajo[c]/12); n=M[k%16]
    if n is not None: pon(t,marimba(b*2**(E[n]/12)*(2 if k%32>=16 and k%4==0 else 1)),.3)
    if k%8 in (0,3): pon(t,tambor(),.75)
    if k%4==2: pon(t,palo(),.22)
    if k%2: pon(t,palo()*.5,.12)
    k+=1
for c in (3.2,6.8,9.4,12.6): pon(c-.2,soplo(),.35)
for c in (14.2,16.2): pon(c,palo(),.55)
for j in range(6): pon(6.8+.12*j,marimba(440*2**(E[j]/12),.3),.22)
pon(17.65,marimba(220,1.2),.5); pon(17.65,marimba(330,1.2),.35); pon(17.65,tambor(),.8)
x=x[:int(R*D)]; x[-int(R*.3):]*=np.linspace(1,0,int(R*.3)); x=np.tanh(x*1.3); x*=.8/np.abs(x).max()
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()

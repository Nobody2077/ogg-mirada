# Hace lo que usa la página: recorta el fondo (webp con transparencia) y calcula la malla que lleva una mirada a otra.
import json,sys,os
import numpy as np
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(__file__)); from puntos import P,PUNTAS
W,H=1344,756; N=['frente','derecha','izquierda','arriba','abajo','cerrados']
yy,xx=np.mgrid[0:H,0:W]; u=xx/W*2-1; v=yy/H*2-1
B=np.stack([u**i*v**j for i in range(6) for j in range(6-i)],-1).reshape(-1,21)
for n in N:
    a=np.asarray(Image.open(f'gemini/{n}.jpg').convert('RGB'),float); f=a.reshape(-1,3)
    m=((a[...,0]>215)&(a[...,1]>90)&(a[...,1]<165)&(a[...,2]<80)).ravel()
    for _ in range(6):
        k=np.linalg.lstsq(B[m][::7],f[m][::7],rcond=None)[0]; e=np.abs(f-B@k).max(1); m=e<9
    fondo=(B@k).reshape(H,W,3); d=np.sqrt((((a-fondo)*[1,1,1])**2).sum(-1))
    al=np.clip((d-14)/46,0,1); solido=nd.binary_opening(al>.6,iterations=1)
    et,c=nd.label(solido); tam=nd.sum(solido,et,range(1,c+1)); solido=np.isin(et,[i+1 for i,t in enumerate(tam) if t>250])
    hu,c=nd.label(~nd.binary_closing(solido,iterations=2)); borde=set(np.unique(np.r_[hu[0],hu[-1],hu[:,0],hu[:,-1]]))
    for i in range(1,c+1):
        z=hu==i
        if i in borde: continue
        cy,cx=nd.center_of_mass(z); hueco=cy>545 or (cy>360 and (cx<390 or cx>945)) # collar y aros: ahí sí se ve el fondo
        if not hueco or np.median(d[z])>14: solido|=z
    solido[290:440,470:874]=True # el centro de la cara nunca es fondo
    if n=='derecha': solido[424:459,845:893]=True # mejilla del mismo naranja que el fondo
    dentro=nd.binary_erosion(nd.binary_closing(solido,iterations=2),iterations=2); cerca=nd.binary_dilation(solido,iterations=5)
    al=np.where(dentro,1,al)*cerca; al=np.where(al<.04,0,al)
    col=np.where(al[...,None]>.02,(a-(1-al[...,None])*fondo)/np.maximum(al[...,None],.02),a); col=np.clip(col,0,255)
    s=al>.95; ix=nd.distance_transform_edt(~s,return_indices=True)[1]; near=col[ix[0],ix[1]]; col=np.where((al<.5)[...,None],near,col)
    Image.fromarray(np.dstack([col,al*255]).round().astype('uint8')).save(f'sitio/img/ogg-{n}.webp',quality=90,method=5,exact=True)
    print(n,'cubierto',round(float((al>.5).mean()),3))
L=np.array([[(250+x/2,20+y/2) for x,y in p] for p in P.values()]+PUNTAS,float)
fijos=[(x,y) for x in range(0,W+1,112) for y in (0,H)]+[(x,y) for x in (0,W) for y in range(63,H,63)]+[(500,600),(560,580),(790,580),(850,600),(450,680),(910,680),(670,640),(600,700),(760,700),(540,740),(820,740)]
L=np.concatenate([L,np.array([[f]*5 for f in fijos],float)])
CX,CY=160,90; gx,gy=np.meshgrid(np.linspace(0,W,CX+1),np.linspace(0,H,CY+1)); G=np.stack([gx.ravel(),gy.ravel()],-1); sal={}
for k,n in enumerate(N[1:5],1):
    q=RBFInterpolator(L[:,0],L[:,k]-L[:,0],kernel='linear',smoothing=2)(G); q=nd.gaussian_filter(q.reshape(CY+1,CX+1,2),(1.2,1.2,0)); q[[0,-1]]=0; q[:,[0,-1]]=0
    T=G.reshape(CY+1,CX+1,2)+q; ax=T[:-1,1:]-T[:-1,:-1]; ay=T[1:,:-1]-T[:-1,:-1]; J=(ax[...,0]*ay[...,1]-ax[...,1]*ay[...,0])/(W/CX*H/CY)
    print(n,'pliegues',int((J<=0).sum()),'mín',round(float(J.min()),2),'error en puntos',round(float(np.abs(nd.map_coordinates(q[...,0],[L[:72,0,1]/H*CY,L[:72,0,0]/W*CX],order=1)-(L[:72,k,0]-L[:72,0,0])).mean()),1),'px'); sal[n]=[round(float(t),1) for t in q.reshape(-1)]
json.dump(dict(w=W,h=H,cx=CX,cy=CY,**sal),open('sitio/js/malla.json','w'),separators=(',',':'))

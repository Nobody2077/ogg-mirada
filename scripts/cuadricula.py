import sys
from PIL import Image,ImageDraw
sal=sys.argv[1]; x0,y0,x1,y1=250,20,1100,600
for n in ['frente','derecha','izquierda','arriba','abajo','cerrados']:
    a=Image.open(f'gemini/{n}.jpg').convert('RGB').crop((x0,y0,x1,y1)).resize(((x1-x0)*2,(y1-y0)*2)); d=ImageDraw.Draw(a)
    for x in range(x0,x1,50): d.line([((x-x0)*2,0),((x-x0)*2,9999)],fill=(255,255,255) if x%100==0 else (40,40,160),width=1); d.text(((x-x0)*2+2,2),str(x),fill='white')
    for y in range(50,y1,50): d.line([(0,(y-y0)*2),(9999,(y-y0)*2)],fill=(255,255,255) if y%100==0 else (40,40,160),width=1); d.text((2,(y-y0)*2+1),str(y),fill='white')
    a.save(f'{sal}/g_{n}.jpg',quality=88)

import sys,glob,os
from PIL import Image,ImageDraw
d=sys.argv[1]; out=sys.argv[2]; w=int(sys.argv[3]) if len(sys.argv)>3 else 270
fs=sorted(glob.glob(d+'/s_*.jpg'),key=lambda f:float(os.path.basename(f)[2:-4])); h=int(w*1920/1080); cols=6 if len(fs)>8 else len(fs)
S=Image.new('RGB',(cols*w,((len(fs)+cols-1)//cols)*h),'#111'); dr=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    x,y=(i%cols)*w,(i//cols)*h; S.paste(Image.open(f).resize((w,h)),(x,y)); dr.rectangle([x,y,x+52,y+16],fill='black'); dr.text((x+3,y+2),os.path.basename(f)[2:-4],fill='yellow')
S.save(out,quality=88)

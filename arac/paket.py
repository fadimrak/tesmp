# hücreler + varlıklar -> 3d/m/<id>.bin (gzip: JSON başlık, satır sonu, hücre baytları y,z,x)
import json,gzip,re,array
TUT={'facing','half','type','axis','open','shape','north','east','south','west','up','down','hinge','part','face','rotation','delay','mode','lit','extended','level','layers','thickness','vertical_direction','pickles','eggs','candles','orientation','leaves','bottom','waterlogged','hanging','distance'}
VAR={'villager','pillager','zombie','drowned','zombified_piglin','player','skeleton','creeper','spider','iron_golem','snow_golem','guardian','squid','glow_squid','slime','chicken','sheep','bee','fox','armadillo','minecart','hopper_minecart','chest_minecart','oak_boat','oak_chest_boat','bamboo_raft','armor_stand'}
def sade(v):
    m=re.match(r'(\w+)(?:\[(.*)\])?$',v); ad=m[1]; q=[]
    for e in filter(None,(m[2] or '').split(',')):
        a,b=e.split('=')
        if a=='age' and ad in('nether_wart','cocoa') or a in TUT and not(b in('false','none') and a not in('up','lit')) and not(a=='level' and b=='0'):
            if a=='lit' and not(b=='true' and re.search('lamp|bulb',ad) or b=='false' and re.search('torch|campfire',ad)): continue
            if a=='up' and b=='false' and not ad.endswith('_wall'): continue
            q.append(e)
    return ad+('['+','.join(sorted(q))+']' if q else '')
def paketle(yol,c,E=(),**ek):
    lo=[min(q[i] for q in c) for i in range(3)]; hi=[max(q[i] for q in c) for i in range(3)]; w,h,d=[b-a+1 for a,b in zip(lo,hi)]
    H={}; pal={}; buf=[0]*(w*h*d)
    for (x,y,z),v in c.items():
        s=H.get(v) or H.setdefault(v,sade(v)); i=pal.setdefault(s,len(pal)+1); buf[(y-lo[1])*w*d+(z-lo[2])*w+x-lo[0]]=i
    V=[[n,*(round(p-l,4) for p,l in zip((x,y,z),lo)),round(r/90)%4] for n,x,y,z,r in E if n in VAR]
    b=array.array('H' if len(pal)>255 else 'B',buf).tobytes()
    o=gzip.compress(json.dumps({'b':[w,h,d],'p':list(pal),**({'v':V} if V else {}),**ek},ensure_ascii=False,separators=(',',':')).encode()+b'\n'+b,9,mtime=0)
    open(yol,'wb').write(o); return (w,h,d),len(c),len(pal),len(o)
if __name__=='__main__':  # python -I arac/paket.py <farm kimliği> <dosya.litematic> <tasarımcı>
    import sys,os; K=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,K); from nbt import litematic
    c={}; E=[]
    for _,_,h,e in litematic(sys.argv[2])[1].values(): c|=h; E+=e
    print(*paketle(f'{K}/../3d/m/{sys.argv[1]}.bin',c,E,t='sema',y=sys.argv[3]))

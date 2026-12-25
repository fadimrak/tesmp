# En küçük NBT / litematic / Anvil okuyucu. Dosyalar yalnızca veri olarak okunur.
import struct,gzip,zlib,zipfile,re
class R:
    def __init__(s,b): s.b=b; s.p=0
    def u(s,f):
        n=struct.calcsize(f); v=struct.unpack_from(f,s.b,s.p)[0]; s.p+=n; return v
    def s(s):
        n=s.u('>H'); v=s.b[s.p:s.p+n].decode('utf8','replace'); s.p+=n; return v
    def arr(s,c,z):
        n=s.u('>i')
        if n<0 or n*z>len(s.b)-s.p: raise ValueError('bozuk dizi')
        v=struct.unpack_from(f'>{n}{c}',s.b,s.p); s.p+=n*z; return v
    def val(s,t,d=0):
        if d>200: raise ValueError('çok derin')
        if t in (1,2,3,4,5,6): return s.u('>'+' bhiqfd'[t])
        if t==7: return s.arr('b',1)
        if t==8: return s.s()
        if t==9:
            e=s.u('>b'); n=s.u('>i'); return [s.val(e,d+1) for _ in range(max(n,0))]
        if t==10:
            o={}
            while (k:=s.u('>b')): n=s.s(); o[n]=s.val(k,d+1)
            return o
        if t==11: return s.arr('i',4)
        if t==12: return s.arr('q',8)
        raise ValueError(f'etiket {t}')
def load(b):
    if b[:2]==b'\x1f\x8b': b=zlib.decompressobj(31).decompress(b,400_000_000)
    r=R(b); t=r.u('>b'); r.s(); return r.val(t)
def name(p):
    q=p.get('Properties') or {}
    return p['Name'].removeprefix('minecraft:')+('['+','.join(f'{k}={v}' for k,v in sorted(q.items()))+']' if q else '')
def litematic(path):
    """{bölge: (konum, boyut, {(x,y,z): durum}, vagon/yaratıklar)}, dünya eksenlerinde"""
    n=load(open(path,'rb').read()); out={}
    for k,r in n['Regions'].items():
        P,Z=r['Position'],r['Size']; sx,sy,sz=(abs(Z[a]) for a in 'xyz'); pal=[name(p) for p in r['BlockStatePalette']]
        bits=max(2,(len(pal)-1).bit_length()); L=[v&0xFFFFFFFFFFFFFFFF for v in r['BlockStates']]; m=(1<<bits)-1
        o=[P[a]+(Z[a]+1 if Z[a]<0 else 0) for a in 'xyz']; c={}
        for i in range(sx*sy*sz):
            b=i*bits; j=b>>6; f=b&63; v=L[j]>>f
            if f+bits>64: v|=L[j+1]<<(64-f)
            q=pal[v&m]
            if q not in('air','cave_air','void_air','structure_void'): c[(o[0]+i%sx,o[1]+i//(sx*sz),o[2]+i//sx%sz)]=q
        E=[(e.get('id','?').removeprefix('minecraft:'),*(e['Pos'][a]+P[t] for a,t in ((0,'x'),(1,'y'),(2,'z'))),(e.get('Rotation') or [0])[0]) for e in r.get('Entities',[]) if 'Pos' in e]
        out[k]=(o,(sx,sy,sz),c,E)
    return n.get('Metadata',{}),out

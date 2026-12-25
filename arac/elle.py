# Elle kurulan 3D modeller. Yazmak için: from paket import paketle; paketle(yol, *kur(ad)[:2], **kur(ad)[2])
# Şeması olmayan farmlar: videodaki yapım adımlarından ya da ölçü ve tariften blok blok
import random,math
F={}; YON=dict(south=0,west=1,north=2,east=3)
class M:
    def __init__(s): s.c={}; s.E=[]
    def k(s,x,y,z,v):
        if v: s.c[x,y,z]=v
        else: s.c.pop((x,y,z),None)
    def d(s,a,b,c,d,e,f,v):
        for y in range(min(b,e),max(b,e)+1):
            for z in range(min(c,f),max(c,f)+1):
                for x in range(min(a,d),max(a,d)+1): s.k(x,y,z,v)
    def cev(s,a,y,c,d,e,f,v):  # içi boş duvar halkası
        for q in ((a,c,d,c),(a,f,d,f),(a,c,a,f),(d,c,d,f)): s.d(q[0],y,q[1],q[2],e,q[3],v)
    def e(s,n,x,y,z,yon=0): s.E.append((n,x+.5,y,z+.5,yon*90))
    def ekle(s,m,dx,dy,dz):
        for (x,y,z),v in m.c.items(): s.c[x+dx,y+dy,z+dz]=v
        s.E+=[(n,x+dx,y+dy,z+dz,r) for n,x,y,z,r in m.E]
def f(ad,**k):
    def w(fn): F[ad]=(fn,k); return fn
    return w
FC=lambda ad,y,**k: ad+'[facing='+y+''.join(f',{a}={b}' for a,b in k.items())+']'
def sandik(m,x,y,z,x2,z2,yon):  # çift sandık: sol yarı yönün saat yönünde öbür yarıya bakar
    dx,dz={'north':(1,0),'east':(0,1),'south':(-1,0),'west':(0,-1)}[yon]; sol=(x+dx,z+dz)==(x2,z2)
    m.k(x,y,z,FC('chest',yon,type='left' if sol else 'right')); m.k(x2,y,z2,FC('chest',yon,type='right' if sol else 'left'))
def toz(m,*P):  # komşularına bağlanan kızıltaş tozu
    P=set(P)
    for x,y,z in P:
        b=[]
        for n,(dx,dz) in dict(north=(0,-1),south=(0,1),west=(-1,0),east=(1,0)).items():
            if (x+dx,y,z+dz) in P or (x+dx,y-1,z+dz) in P: b.append(n+'=side')
            elif (x+dx,y+1,z+dz) in P: b.append(n+'=up')
        if len(b)==1: o=dict(north='south',south='north',west='east',east='west')[b[0].split('=')[0]]; b.append(o+'=side')
        m.k(x,y,z,'redstone_wire'+('['+','.join(b)+']' if b else ''))
def zemin(m,a,c,d,f,y=-1,delik=()):
    for x in range(a,d+1):
        for z in range(c,f+1):
            if (x,z) not in delik and (x,y,z) not in m.c: m.k(x,y,z,'grass_block')

# --- videodan adım adım ---
@f('deniz-otu',t='video',y='Clash Titan')
def _(m):
    m.k(1,0,0,FC('dispenser','south')); m.k(0,0,1,FC('observer','east'))
    for q in ((0,0,2),(2,0,1),(2,0,2),(1,1,0)): m.k(*q,'smooth_stone')
    for x in (0,2):
        for z in (1,2): m.k(x,1,z,'glass')
    for z in (1,2): m.k(1,2,z,'smooth_stone_slab[type=bottom]')
    for y in (0,1): m.k(1,y,2,FC('oak_wall_sign','east')); m.k(1,y,1,'tall_seagrass[half=%s]'%('lower','upper')[y])
    toz(m,(-1,0,1),(-1,0,0),(0,0,0)); m.k(1,-1,1,'dirt'); zemin(m,-2,-1,3,3)
@f('sarkan-yosun',t='video',y='UForced')
def _(m):
    sandik(m,0,0,1,0,2,'east'); m.k(0,0,0,FC('hopper','south')); m.k(0,1,1,'glass')
    for q in ((-1,1,0),(-1,2,0),(0,1,-1),(0,2,-1),(1,1,0),(0,3,0),(1,2,-1),(1,1,1)): m.k(*q,'smooth_stone')
    m.k(1,2,0,FC('dispenser','west')); m.k(1,0,1,FC('sticky_piston','north')); m.k(1,0,0,FC('observer','up')); m.k(1,1,-1,FC('observer','down'))
    m.k(1,0,2,'lever[face=wall,facing=south]'); m.k(1,2,1,FC('hopper','north')); sandik(m,1,3,0,1,3 and 1,'east')
    m.k(0,2,0,'pale_hanging_moss[tip=false]'); m.k(0,1,0,'pale_hanging_moss[tip=true]')
@f('camur',t='video',y='UForced')
def _(m):
    G='white_stained_glass'; sandik(m,0,0,0,1,0,'south'); m.k(1,1,0,FC('hopper','down'))
    for q in ((0,1,0),(-1,1,0),(0,1,-1),(0,1,-2),(3,1,-2),(3,2,-2),(2,1,-3),(2,2,-3),(1,1,-2),(1,2,-2),(2,0,-2),(2,3,0),(2,3,-3),(1,3,-1),(1,3,-2),(3,3,-1),(3,3,-2),(2,4,-1),(2,4,-2),(2,0,0)): m.k(*q,G)
    m.k(0,2,0,FC('repeater','west')); m.k(0,2,-1,FC('repeater','north')); m.k(-1,2,0,'redstone_torch'); m.k(0,2,-2,'redstone_torch')
    m.k(1,2,-1,FC('dispenser','south')); m.k(1,1,-1,FC('hopper','east')); m.k(2,1,-1,FC('dispenser','north')); m.k(2,2,-1,FC('hopper','west'))
    m.k(2,1,0,FC('dropper','south')); m.k(3,1,0,FC('hopper','west')); sandik(m,3,2,0,3,1,'west'); toz(m,(2,2,0)); m.k(1,2,0,'mud')
    m.k(2,3,-1,'water'); m.k(2,3,-2,'water'); m.k(2,2,-2,'water[level=8]'); m.k(2,1,-2,'water[level=8]')
@f('parlayan-meyve',t='video',y='Madzify')
def _(m):
    m.k(0,0,0,FC('hopper','east')); m.k(1,0,0,FC('hopper','north')); sandik(m,1,0,-1,2,-1,'north'); m.k(0,1,0,'barrel[facing=up]'); m.k(0,1,1,FC('hopper','north'))
    m.k(0,2,0,FC('dispenser','south')); m.k(0,2,1,'cave_vines[berries=true]'); m.k(0,3,1,FC('observer','down'))
    for q in ((0,3,0),(0,4,1),(0,1,2),(0,0,2)): m.k(*q,'stone')
    toz(m,(0,4,0)); m.k(-1,2,1,'oak_trapdoor[facing=west,half=top,open=true]'); m.k(1,2,1,'oak_trapdoor[facing=east,half=top,open=true]'); m.k(0,2,2,'oak_trapdoor[facing=south,half=top,open=false]')
    for y in (0,1): m.k(0,y,3,FC('ladder','south'))
    zemin(m,-2,-3,4,5)
@f('yun-farm',t='video',y='Fortevan')
def _(m):
    for x,z,y in ((-1,-1,'south'),(1,-1,'south'),(1,1,'west')): m.k(x,0,z,FC('observer',y)); m.k(x,1,z,FC('dispenser',y))
    m.k(0,0,-1,FC('dispenser','south')); m.k(0,0,0,'tall_dry_grass'); m.k(0,1,-1,'glass'); m.k(0,1,0,'glass')
    for x,z in ((-2,0),(-1,1),(0,2),(2,0)): m.d(x,0,z,x,1,z,'glass')
    for x,z in ((-1,0),(1,0),(0,1)): m.k(x,1,z,'stone_brick_slab[type=top]')
    for x,z in ((-1,-2),(1,-2),(2,1)): m.k(x,0,z,'stone_bricks')
    toz(m,(0,0,-2),(-1,1,-2),(1,1,-2),(-1,2,-1),(1,2,-1),(1,2,0),(1,2,1),(2,1,1)); m.k(-1,0,-3,'stone_button[face=wall,facing=north]')
    m.e('sheep',-1,0,0,3); m.e('sheep',1,0,0,1); m.e('sheep',0,0,1,2)
    zemin(m,-3,-5,3,3); m.d(-3,-2,-5,3,-2,3,'dirt'); m.d(-3,-3,-5,3,-3,3,'stone')
    for x in (-1,0,1):
        for z in (0,1): m.k(x,-2,z,None)
    for x,z,s in ((-1,0,'south_east'),(1,0,'south_west'),(-1,1,'north_east'),(1,1,'north_west'),(0,0,'east_west')): m.k(x,-2,z,f'rail[shape={s}]')
    m.k(0,-2,1,'powered_rail[shape=east_west,powered=true]'); m.k(0,-2,2,'redstone_torch'); m.k(0,-3,0,FC('hopper','north')); sandik(m,0,-3,-1,0,-2,'east')
    for z in (-1,-2,-3,-4): m.k(0,-2,z,None)
    m.k(0,-1,-4,'oak_trapdoor[facing=south,half=top,open=false]'); m.e('hopper_minecart',0,-2,0)
@f('mantar',t='video',y='Clash Titan')
def _(m):
    T='smooth_stone'; m.d(0,0,0,10,0,10,T); m.cev(0,1,0,10,1,10,T); m.cev(0,2,0,10,2,10,T+'_slab[type=bottom]')
    for z in range(1,9): m.d(1,1,z,9,1,z,'water'+(f'[level={z-1}]' if z>1 else ''))
    for x in range(1,10): m.k(x,0,9,f'water[level={max(1,9-x) if x<9 else 7}]' if x>1 else 'water')
    m.d(1,-1,9,8,-1,9,'dirt'); m.k(9,-1,9,FC('hopper','south')); sandik(m,8,-1,10,9,10,'south'); m.k(8,0,10,'glass'); m.k(9,0,10,'glass')
    for q in ((5,2,10),(5,2,9),(5,2,8),(5,2,7),(5,2,6),(6,2,10),(6,2,9),(6,2,8),(6,2,7),(5,3,7),(5,4,7),(5,3,10)): m.k(*q,T)
    m.k(5,2,5,'dirt'); m.k(5,3,6,FC('dispenser','north')); m.k(5,4,6,FC('ladder','north')); m.k(5,3,8,FC('comparator','north')); m.k(5,3,9,FC('repeater','north'))
    toz(m,(6,3,7),(6,3,8),(6,3,9),(6,3,10)); m.k(6,2,11,'lever[face=wall,facing=south]'); m.k(5,1,11,FC('ladder','south')); m.k(5,0,11,FC('ladder','south'))
    m.d(5,3,5,5,7,5,'mushroom_stem'); m.d(2,8,2,8,8,8,'brown_mushroom_block')
    for x in (2,8):
        for z in (2,8): m.k(x,8,z,None)
    m.d(1,13,1,9,13,9,T); m.d(1,14,1,9,14,9,T+'_slab[type=bottom]'); zemin(m,-2,-2,12,13,-1,{(8,11),(9,11),(8,12),(9,12)})
@f('nether-mantari',t='video',y='ncolyer, Helm')
def _(m):
    T='smooth_stone'; zemin(m,-4,-5,4,6,0); m.d(-4,-1,-5,4,-1,6,'dirt'); m.d(-4,-2,-5,4,-2,6,'dirt')
    for x in range(-2,3): m.k(x,0,-3,FC('piston','south')); m.k(x,0,4,FC('piston','north')); m.k(x,0,3,None)
    m.k(0,-1,0,FC('dispenser','up')); m.k(0,0,0,'warped_nylium'); m.k(0,0,1,'warped_nylium'); toz(m,(-1,-1,0),(-2,-1,0)); m.k(-2,0,0,'dirt'); m.k(-3,0,0,None); m.k(-3,-1,0,'lever[face=floor,facing=west]')
    for z in (-3,4):
        for x in (-1,1): m.k(x,1,z,T)
        m.k(0,2,z,T)
    m.d(0,3,-2,0,3,3,T); toz(m,*[(0,4,z) for z in range(-2,4)],(0,3,-3),(0,3,4),*[(x,2,z) for x in (-1,1) for z in (-3,4)])
    m.k(0,2,-2,FC('redstone_wall_torch','south')); m.k(0,2,3,FC('redstone_wall_torch','north',lit='false')); m.k(-1,3,0,'lever[face=wall,facing=west]')
    r=random.Random(4)
    for x in range(-2,3):
        for z in range(-2,3): m.k(x,1,z,r.choice(['warped_roots','warped_roots','warped_fungus','nether_sprouts',None]))
@f('creeper-farm',t='video',y='Chapman Farms')
def _(m):
    W=set()
    for z in range(13): W|={(0,z),(15,z)}
    for x in range(5): W|={(x,0),(15-x,0),(x,12),(15-x,12)}
    for a,b in ((5,1),(6,2),(7,3),(7,4)): W|={(a,b),(15-a,b),(a,12-b),(15-a,12-b)}
    ic=lambda x,z: 0<x<15 and 0<z<12 and (x,z) not in W and (z>[0,0,0,0,0,1,2,4][min(x,15-x)] and z<12-[0,0,0,0,0,1,2,4][min(x,15-x)])
    for x,z in W: m.d(x,1,z,x,2,z,'stone_bricks'); m.k(x,3,z,'mud_brick_slab[type=bottom]')
    zemin(m,-1,-1,16,13,0,{(x,z) for x in (7,8) for z in (5,6,7)})
    for x in range(1,15):
        for z in range(1,12):
            if ic(x,z): m.k(x,3,z,'mud_brick_slab[type=bottom]'); m.k(x,2,z,'spruce_trapdoor[facing=north,half=top,open=false]')
    for x in (2,5,10,13):
        for z in (3,6,9): m.k(x,1,z,'deepslate_tile_slab[type=bottom]')
    for z in (5,6,7): m.k(7,0,z,'spruce_trapdoor[facing=east,half=top,open=true]'); m.k(8,0,z,'spruce_trapdoor[facing=west,half=top,open=true]')
    for x in (6,9): m.d(x,-3,4,x,-1,17,'dirt'); m.d(x,-7,18,x,-1,24,'stone')
    m.d(7,-3,4,8,-1,4,'dirt'); m.d(6,-4,4,9,-4,17,'stone'); m.d(7,-1,8,8,-1,17,'dirt')
    for z in range(5,13): m.d(7,-3,z,8,-3,z,'water'+(f'[level={z-5}]' if z>5 else ''))
    for z in range(13,18): m.d(7,-4,z,8,-4,z,'water'+(f'[level={z-13}]' if z>13 else '')); m.d(7,-5,z,8,-5,z,'stone')
    m.d(7,-6,18,8,-6,18,'soul_campfire[facing=south]'); m.d(7,-7,18,8,-7,18,FC('hopper','south')); sandik(m,7,-7,19,8,19,'south')
    m.d(7,-5,19,8,-3,19,'glass'); m.d(6,-8,18,9,-8,24,'stone'); m.d(7,-7,24,8,-1,24,'stone'); m.k(7,-5,23,'wall_torch[facing=north]')
    for x,z in ((3,5),(12,7)): m.e('armadillo',x,1,z) if False else None
    m.e('creeper',4,1,4,0); m.e('creeper',11,1,8,2)
@f('koylu-patates',t='video',y='Rectic 7')
def _(m):
    P='stripped_birch_wood'; X=lambda x,z:(x,z)
    def halka(x0): # köşeleri kırık 13x11 sekizgen
        H=set()
        for x in range(3,10): H|={(x,0),(x,10)}
        for z in range(3,8): H|={(0,z),(12,z)}
        for a,b in ((1,2),(2,1)): H|={(a,b),(12-a,b),(a,10-b),(12-a,10-b)}
        H|={(2,2),(10,2),(2,8),(10,8)}
        return {(x+x0,z) for x,z in H}
    def ici(x,z): return 0<x<12 and 0<z<10 and min(x,12-x)+min(z,10-z)>4-0 or 2<x<10 and 0<z<10 or 0<x<12 and 2<z<8
    for x0 in (0,17):
        H=halka(x0)
        for x,z in H:
            for dx,dz,y in ((0,-1,'south'),(0,1,'north'),(-1,0,'east'),(1,0,'west')):
                if (x+dx,z+dz) not in H and not ici(x+dx-x0,z+dz) and not (13<=x+dx<=16 and 3<=z+dz<=7): m.k(x+dx,0,z+dz,FC('deepslate_tile_stairs',y)); m.k(x+dx,10,z+dz,'deepslate_tile_slab[type=bottom]')
        for kat in (0,5):
            for x,z in H:
                m.k(x,kat,z,P); m.k(x,kat+4,z,P)
                kose=(x-x0,z) in ((3,0),(9,0),(3,10),(9,10),(0,3),(0,7),(12,3),(12,7),(2,1),(10,1),(2,9),(10,9),(1,2),(11,2),(1,8),(11,8),(2,2),(10,2),(2,8),(10,8))
                for y in (1,2,3): m.k(x,kat+y,z,P if kose or y==3 else 'glass')
            for x in range(1,12):
                for z in range(1,10):
                    if ici(x,z) and (x+x0,z) not in H: m.k(x+x0,kat,z,'farmland[moisture=7]'); m.k(x+x0,kat+1,z,'potatoes[age=7]'); m.k(x+x0,kat+4,z,'dirt')
            m.k(x0+6,kat,5,'water'); m.k(x0+6,kat+1,5,'composter[level=0]'); m.k(x0+6,kat+2,5,'lantern'); m.e('villager',x0+4,kat+1,4,3); 
            for z in (1,9): m.k(x0+4,kat+2,z,FC('wall_torch','south' if z==1 else 'north')); m.k(x0+8,kat+2,z,FC('wall_torch','south' if z==1 else 'north'))
        for x,z in H: m.k(x,10,z,'deepslate_tile_slab[type=bottom]')
        for x in range(1,12):
            for z in range(1,10):
                if ici(x,z): m.k(x+x0,10,z,'deepslate_tile_slab[type=bottom]')
    for kat in (0,5):
        m.d(13,kat,3,16,kat,7,'bricks'); m.d(13,kat+1,3,16,kat+4,3,'bricks'); m.d(13,kat+1,7,16,kat+4,7,'bricks'); m.d(14,kat+1,3,15,kat+2,3,'glass'); m.d(14,kat+1,7,15,kat+2,7,'glass')
        m.d(13,kat+4,4,16,kat+4,6,'bricks'); m.k(14,kat,5,FC('hopper','east')); m.k(15,kat,5,FC('hopper','south')); sandik(m,14,kat,6,15,6,'north'); m.e('villager',14,kat+1,5,1); m.e('villager',15,kat+1,5,3)
        m.k(13,kat+1,5,None); m.k(12,kat+1,5,None); m.k(17,kat+1,5,None); m.k(14,kat+1,4,'white_bed[facing=east,part=foot]'); m.k(15,kat+1,4,'white_bed[facing=east,part=head]')
    m.d(13,10,3,16,10,7,'deepslate_tile_slab[type=bottom]')

@f('mega-patates',t='video',y='Kismet',n='Kulenin 4 katı gösterildi, videoda aynı kat onlarca kez üst üste tekrarlanıyor. Vagon boşaltma ve depo bölümü videoda ayrıntılı gösterilmediği için çizilmedi')
def _(m):
    # Dört eşkenar dörtgen modül (yarıçap 9) çapraz cam ve su hatlarıyla birbirine yaslanır; varilleri merkezden 10 blok uzakta
    MOD=((0,10),(0,-10),(10,0),(-10,0)); BOS={(x,z) for x in (-1,0,1) for z in (-1,0,1)}
    ici=lambda x,z: any(abs(x-a)+abs(z-b)<=9 and max(abs(x),abs(z))<=18 for a,b in MOD) and (x,z) not in BOS
    TAR={(x,z) for x in range(-19,20) for z in range(-19,20) if ici(x,z)}
    KEN={(x+a,z+b) for x,z in TAR for a in (-1,0,1) for b in (-1,0,1) if abs(a)+abs(b)==1}-TAR-BOS
    TUM=TAR|KEN|BOS
    for kat in range(4):
        y=kat*5
        for x,z in TUM: m.k(x,y,z,'terracotta')
        for z in range(-18,19):  # zikzak ray: her satır bir sonrakine uçtan döner
            X=sorted(x for x,q in TUM if q==z); a,b=X[0]+1,X[-1]-1
            for x in range(a,b+1): m.k(x,y+1,z,'powered_rail[powered=true,shape=east_west]' if (x+z)%9==0 else 'rail[shape=east_west]')
        for z in range(-18,18,2):
            for s in (-1,1):
                u=min(max(s*x for x,q in TUM if q==w)-1 for w in (z,z+1)); w=z if s>0 else z-1
                if s<0 and z==-18: continue
                u=min(max(s*x for x,q in TUM if q==v)-1 for v in (w,w+1))
                for v in (w,w+1):
                    for x in range(u+1,20): m.k(s*x,y+1,v,None)
                m.k(s*u,y+1,w,'rail[shape=south_%s]'%('west' if s>0 else 'east')); m.k(s*u,y+1,w+1,'rail[shape=north_%s]'%('west' if s>0 else 'east'))
        for x,z in TAR: m.k(x,y+2,z,'farmland[moisture=7]'); m.k(x,y+3,z,'potatoes[age=%d]'%(7 if (x*7+z*13+kat)%5 else 3))
        for x,z in KEN:
            capraz=abs(x)==abs(z) and abs(x)<10; m.k(x,y+2,z,'water' if capraz else 'dark_oak_log[axis=y]'); m.k(x,y+3,z,'glass')
            m.k(x,y+4,z,'glowstone' if (abs(x),abs(z)) in ((2,2),(9,9),(10,10),(2,18),(18,2),(5,14),(14,5)) else 'glass')
        for x,z in BOS: m.k(x,y+2,z,'spruce_planks'); m.k(x,y+3,z,'glass' if x and z else None if x==z==0 else 'spruce_trapdoor[facing=north,half=bottom,open=false]')
        for a,b in MOD:
            m.k(a,y+3,b,'composter[level=0]')
            for x in (-1,0,1):
                for z in (-1,0,1): m.k(a+x,y+4,b+z,'spruce_trapdoor[facing=north,half=bottom,open=false]')
            m.e('villager',a+(3 if a==0 else 0),y+3,b+(3 if b==0 else 0),(a+b+kat)%4)
        for x,z in ((-6,-12),(3,9),(8,2)): m.e('hopper_minecart',x,y+1,z,1)

# --- tariften ---
@f('tas-jenerator',t='tarif',y='Shulkercraft')
def _(m):
    m.d(0,0,0,5,0,3,'stone')
    for x in range(1,5): m.k(x,0,2,FC('hopper','east')); m.k(x,1,1,'water'); m.k(x,1,2,'stone'); m.k(x,2,2,'lava'+(f'[level={(x-1)*2}]' if x>1 else ''))
    m.k(5,0,2,FC('chest','east',type='single')); m.d(0,1,0,5,2,0,'stone')
    for x in (0,5): m.d(x,1,1,x,2,2,'stone')
    m.d(0,2,1,5,2,1,'stone'); m.d(0,1,3,5,2,3,'stone'); m.k(2,1,3,'spruce_trapdoor[facing=south,half=bottom,open=true]'); m.k(3,1,3,'stone_slab[type=bottom]'); m.k(2,2,3,'spruce_trapdoor[facing=south,half=bottom,open=false]')
@f('koylu-havuc',t='tarif',y='Voltrox')
def _(m):
    T='smooth_stone'
    for x0 in (0,10):
        m.d(x0+1,0,1,x0+7,0,7,'farmland[moisture=7]'); m.d(x0+1,1,1,x0+7,1,7,'carrots[age=7]'); m.cev(x0,0,0,x0+8,1,8,T)
        m.k(x0+4,0,4,'water'); m.k(x0+4,1,4,'composter[level=0]'); m.k(x0+4,2,4,'glowstone')
    for x,y,sx in ((8,'east',7),(10,'west',11)): m.k(x,0,4,FC('hopper',y)); m.k(x,0,5,FC('hopper',y)); m.k(x,1,4,'rail[shape=north_south]'); m.e('hopper_minecart',x,1,4); m.e('hopper_minecart',x,1.35,4); m.k(x,2,4,f'oak_trapdoor[facing={y},half=top,open=true]')
    sandik(m,9,0,4,9,5,'south'); m.k(9,0,3,'fletching_table'); m.k(9,1,3,T); m.k(9,1,5,T); m.k(9,2,3,T+'_slab[type=bottom]'); m.k(9,2,5,T+'_slab[type=bottom]'); m.k(9,3,4,T+'_slab[type=bottom]')
    m.e('villager',9,1,4,0); m.e('villager',3,1,2,3); m.e('villager',14,1,6,1)
@f('kil',t='tarif',y='BlokWay')
def _(m):
    for x in (0,13): m.d(x,0,0,x,2,0,'stone_bricks')
    m.d(1,2,0,12,2,0,'stone_bricks'); m.d(1,1,0,12,1,0,'pointed_dripstone[thickness=tip,vertical_direction=down]'); m.d(1,3,0,12,3,0,'mud'); m.d(9,3,0,12,3,0,'clay'); zemin(m,-1,-2,14,2)
@f('armadillo-pulu',t='tarif',y='BlokWay')
def _(m):
    for x in range(5):
        for z in range(5):
            if x in(0,4) or z in(0,4): m.k(x,1,z,'oak_fence['+','.join(f'{n}=true' for n,(a,b) in dict(north=(x,z-1),south=(x,z+1),west=(x-1,z),east=(x+1,z)).items() if 0<=a<5 and 0<=b<5 and (a in(0,4) or b in(0,4)))+']')
            else: m.k(x,0,z,FC('hopper','east' if x<3 else 'south'))
    m.k(3,0,4,FC('hopper','south')); m.k(3,0,5,FC('chest','south',type='single')); zemin(m,-1,-1,5,6,0,{(3,6)}); m.d(-1,-1,-1,5,-1,6,'dirt')
    m.e('armadillo',1,1,1,0); m.e('armadillo',3,1,2,1); m.e('armadillo',2,1,3,3)

# --- kuraldan, benzerinden ya da kendi çizimimizden ---
@f('ametist',t='benzer',y='ilmango',n='Örnek bir jeot için, ilmango tasarımını otomatik yerleştiren Geodesy modunun kurallarıyla kuruldu. Makinelerin yeri her jeotta değişir, karttaki rakam 24 jeotun toplamıdır')
def _(m):  # yerleşim kuralları: github.com/kosmolot-mods/geodesy (MIT)
    r=random.Random(11); D=dict(east=(1,0,0),west=(-1,0,0),up=(0,1,0),down=(0,-1,0),south=(0,0,1),north=(0,0,-1)); T=dict(east='west',west='east',up='down',down='up',south='north',north='south')
    git=lambda p,d,k=1: tuple(a+b*k for a,b in zip(p,d)); I='iron_block'; R=range(-6,7)
    bud=[(x,y,z) for x in R for y in R for z in R if 4.5<math.dist((x,y,z),(0,0,0))<=5.5 and r.random()<.09]
    lo=[min(b[i] for b in bud)-1 for i in (0,1,2)]; hi=[max(b[i] for b in bud)+1 for i in (0,1,2)]; kris={}
    for b in bud:
        m.k(*b,'budding_amethyst')
        for n,d in D.items():
            p=git(b,d)
            if p not in bud: kris.setdefault(p,n)
    for p,n in kris.items(): m.k(*p,FC('amethyst_cluster',n))
    kalan=set(kris); tetik={}; toplam=0
    for yon in ('east','south','up'):
        ax=[abs(v) for v in D[yon]].index(1); iz=lambda p: tuple(hi[ax]+2 if i==ax else v for i,v in enumerate(p)); yan=[d for d in D.values() if not d[ax]]
        engel={iz(b) for b in bud}; hedef={iz(p) for p in kalan}-engel; kalan={p for p in kalan if iz(p) in engel}
        ic=lambda p: p not in engel and all(lo[i]<=p[i]<=hi[i] for i in (0,1,2) if i!=ax); kom=lambda p: [git(p,d) for d in yan]
        alan=[p for p in {iz((x,y,z)) for x in range(lo[0],hi[0]+1) for y in range(lo[1],hi[1]+1) for z in range(lo[2],hi[2]+1)} if ic(p)]; alan.sort()
        def coz():
            renk={}; kok=set(); sol=set(hedef); L=[]
            while 1:
                en=(1,)
                for _ in range(900):
                    a=r.choice(alan); u=r.choice(yan); q=r.choice([d for d in yan if d!=u]); govde=[a,git(a,u),git(a,u,2)]; e=git(a,q); s={*govde,e}; c=r.randrange(2)
                    uy=lambda p: ic(p) and p not in renk and all(renk.get(k)!=c for k in kom(p))
                    if not all(map(uy,s)) or any(k in kok for g in govde for k in kom(g)): continue
                    while len(s)<12:
                        ad=sorted({k for p in s for k in kom(p) if k not in s and uy(k)}); w=[k for k in ad if k in sol] or [k for k in ad if any(j in sol and j not in s for j in kom(k))]
                        if not w: break
                        s.add(r.choice(w))
                    if len(s&sol)>en[0]: en=(len(s&sol),s,a,u,e,c,govde)
                if len(en)<2: return len(sol),L
                _,s,a,u,e,c,govde=en; renk|={p:c for p in s}; kok|=set(govde); sol-=s; L.append(en)
        kac,L=min((coz() for _ in range(8)),key=lambda q:(q[0],len(q[1]))); toplam+=kac; A=D[yon]; tetik[yon]=[]
        for _,s,a,u,e,c,_g in L:
            y1,y2=('slime_block','honey_block') if c else ('honey_block','slime_block'); un=next(n for n,d in D.items() if d==u)
            for p in s: m.k(*p,y1)
            m.k(*git(e,A),'obsidian'); m.k(*(lo[ax]-2 if i==ax else v for i,v in enumerate(e)),'obsidian'); o=lambda k,h,v: m.k(*git(git(a,A,k),u,h),v)
            for k,h in ((2,1),(2,2),(3,2),(4,1),(4,2),(5,1)): o(k,h,y2)
            o(2,0,FC('sticky_piston',T[yon])); o(3,0,'redstone_lamp[lit=false]'); o(3,1,FC('observer',un)); o(4,0,FC('observer',T[yon])); o(5,0,FC('sticky_piston',yon)); o(6,1,FC('sticky_piston',T[yon])); o(7,1,FC('observer',yon)); o(8,1,'note_block'); o(9,0,'obsidian')
            for k in (6,7,8): o(k,0,'slime_block')
            tetik[yon].append(git(git(a,A,9),u))
    X,Y,Z=(v+2 for v in hi); x0,y0,z0=(v-2 for v in lo)  # duvar kutusu
    for x in range(x0,X+1):
        for y in range(y0,Y+1):
            for z in range(z0,Z+1):
                if (x in (x0,X) or z in (z0,Z) or y==y0) and (x,y,z) not in m.c: m.k(x,y,z,'moss_block')
    # suyla toplama: köşelerden ortadaki gidere
    a,b,c,d=x0+1,X-1,z0+1,Z-1; w=b-a+1; h=d-c+1; gx=[a+w//2-(w%2==0),a+w//2]; gz=[c+h//2-(h%2==0),c+h//2]; dol=max(1,(w+h-len(set(gx))-len(set(gz)))//2-8); su={}
    for (x,z),(i,j),(k,l) in (((a,c),(1,0),(0,1)),((b,c),(0,1),(-1,0)),((b,d),(-1,0),(0,-1)),((a,d),(0,-1),(1,0))):
        m.k(x,y0+1,z,'moss_block'); m.k(x,y0+2,z,'water')
        for n in range(1,dol+1): su[x+i*n,z+j*n]=su[x+k*n,z+l*n]=0
    Q=list(su)
    for p in Q:
        for i,j in ((1,0),(-1,0),(0,1),(0,-1)):
            q=(p[0]+i,p[1]+j)
            if a<=q[0]<=b and c<=q[1]<=d and (q[0] in (a,b))+(q[1] in (c,d))<2 and q not in su and su[p]<7: su[q]=su[p]+1; Q.append(q)
    for (x,z),l in su.items(): m.k(x,y0+1,z,f'water[level={l}]' if l else 'water')
    for x in set(gx):
        for z in set(gz): m.k(x,y0,z,'spruce_wall_sign[facing=south]'); m.k(x,y0-1,z,FC('hopper','south'))
        for z in range(max(gz)+1,Z+1): m.k(x,y0-1,z,FC('hopper','south'))
    if len(set(gx))==2: sandik(m,gx[0],y0-1,Z+1,gx[1],Z+1,'south')
    else: sandik(m,gx[0],y0-1,Z+1,gx[0]+1,Z+1,'south')
    # saat: iki huni, 41+305 çubuk
    sx,sy,sz=(lo[0]+hi[0])//2+3,hi[1]+13,(lo[2]+hi[2])//2+1; P=lambda i,j,k,v: m.k(sx-i,sy+k,sz-j,v)
    for i in range(6):
        for j in range(3): P(i,j,0,I)
    for i in (0,5): P(i,1,1,I); P(i,2,1,I); P(i,0,1,'redstone_wire[east=side,west=side,north=side,south=side]'); P(i,2,2,'redstone_wire[east=side,west=side,north=side,south=side]')
    P(-1,2,1,'lever[face=wall,facing=east,powered=true]'); P(3,0,1,'redstone_block'); P(3,2,2,'redstone_block'); P(2,1,1,FC('dropper','west')); P(3,2,1,FC('hopper','east')); P(3,1,1,FC('hopper','east')); P(2,2,1,FC('hopper','west')); P(2,1,2,'note_block')
    for i,j,k in ((1,0,1),(1,2,2)): P(i,j,k,FC('sticky_piston','west')); P(5-i,j,k,FC('sticky_piston','east'))
    for j in (1,2): P(1,j,1,FC('comparator','west')); P(4,j,1,FC('comparator','east'))
    P(-1,0,0,'redstone_wall_torch[facing=east,lit=false]')
    # tetik hatları
    tx=sx+1; ty=sy-1; tel=set(); tekrar={}
    for x,y,z in tetik['up']: tel|={(x,ty,k) for k in range(min(z,sz),max(z,sz)+1)}
    ux=[p[0] for p in tetik['up']]+[tx]; tel|={(x,ty,sz) for x in range(min(ux),max(ux)+1)}
    ey=min(p[1] for y in ('east','south') for p in tetik[y])-1; ex=X+12; ez=Z+12
    def hat(p,yn,n,sayac,in_=lambda i:0,bos=lambda p:1):  # n adım gider, 12 tozda bir tekrarlayıcı koyar
        for i in range(n):
            if sayac>=11 and bos(git(p,D[yn])): p=git(p,D[yn]); tekrar[p]=FC('repeater',T[yn],delay=1); sayac=0; continue
            p=git(p,D[yn]); p=(p[0],p[1]-(1 if p[1]>ey and in_(p) and git(p,D[T[yn]]) not in tekrar else 0),p[2]); tel.add(p); sayac+=1
        return p,sayac
    p,s=hat((tx,ty,sz),'east',ex+2-tx,0,lambda p:p[0]>X+1); p,s=hat(p,'south',ez-sz,s,lambda p:1); m_=p
    dolu={('east',q[2]) for q in tetik['east']}|{('south',q[0]) for q in tetik['south']}
    q,s1=hat(p,'west',2,s); hat(q,'north',ez-min(t[2] for t in tetik['east']),s1,bos=lambda p:('east',p[2]) not in dolu); hat(q,'west',ex-min(t[0] for t in tetik['south']),s1,bos=lambda p:('south',p[0]) not in dolu)
    assert m_[1]==ey,(m_,ey)
    toz(m,*tel)
    for q,v in tekrar.items(): m.k(*q,v)
    for x,y,z in tel|set(tekrar):
        if (x,y-1,z) not in m.c: m.k(x,y-1,z,I)
    for yon in ('east','south'):
        A=D[yon]
        for q in tetik[yon]:
            m.k(*q,FC('observer',yon)); alt=(q[0],ey+1,q[2])
            for y in range(ey+1,q[1]+1): g=git((q[0],y,q[2]),A); m.k(*g,'scaffolding[bottom=false,distance=0]')
            m.k(*git(alt,A,2),'scaffolding[bottom=false,distance=0]'); m.k(*git(git(alt,A),D['down']),FC('iron_trapdoor',yon,half='top',open='false')); m.k(*git(git(alt,A,2),D['down']),'target')
    m.kacan=(toplam,len(kris),len(kalan),{k:len(v) for k,v in tetik.items()})
@f('yumurta',t='kendi')
def _(m):
    for i in range(4): # dört bölme, her birinde 25 tavuk
        x0=i*5
        for x in range(3):
            for z in range(3): m.k(x0+1+x,0,1+z,FC('hopper','south' if x==1 else ('east' if x==0 else 'west')))
        m.cev(x0,1,0,x0+4,2,4,'glass'); m.cev(x0,0,0,x0+4,0,4,'oak_planks'); m.k(x0+2,0,4,FC('hopper','south')); sandik(m,x0+2,0,5,x0+1,5,'south'); m.k(x0+2,1,4,'oak_fence_gate[facing=south,open=false]')
        m.d(x0,3,0,x0+4,3,4,'oak_slab[type=bottom]'); m.d(x0+1,3,1,x0+3,3,3,'glass'); m.k(x0,3,0,'lantern'); m.k(x0+4,3,4,'lantern')
        for a in range(5):
            for b in range(5): m.E.append(('chicken',x0+1.3+a*.6,1,1.3+b*.6,((a*3+b*5)%4)*90))
    zemin(m,-1,-1,20,7)
@f('bogulmus',t='video',y='Fortun8diamond')
def _(m):  # y=0: videodaki y=184; x doğu, z güney, öldürme odası 0..2 x 0..1
    T='smooth_stone'; Y=(0,1,2); SL='smooth_stone_slab[type=bottom]'
    m.d(-1,0,-1,3,0,4,T)
    for x in (-1,3): m.d(x,0,-2,x,10,6,T)
    for x in Y:  # alt kat: çürük eti lava atan ayıklayıcı
        for z in (-1,1,3,5): m.k(x,1,z,T)
        m.k(x,1,0,'lava' if x==1 else 'lava[level=2]'); m.k(x,1,2,'redstone_wall_torch[facing=north,lit=true]'); m.k(x,1,4,FC('repeater','south',delay=1))
        m.k(x,2,-1,T); m.k(x,2,0,FC('dropper','down')); m.k(x,2,1,FC('hopper','north')); m.d(x,2,2,x,2,4,T)
        m.k(x,3,1,FC('hopper','south')); m.k(x,3,2,FC('comparator','north'));
        m.k(x,4,0,FC('chest','east',type='left')); m.k(x,4,1,FC('chest','east',type='right')); m.d(x,4,2,x,4,6,T)
        for z in (0,1): m.k(x,5,z,FC('hopper','down')); m.k(x,6,z,'campfire[facing=south,lit=false]')
        m.d(x,6,-1,x,10,-1,T); m.d(x,7,2,x,8,2,'glass'); m.d(x,9,2,x,10,2,T); m.d(x,7,6,x,10,6,T)
    toz(m,*[(x,3,z) for x in Y for z in (3,4)],*[(x,2,5) for x in Y]); toz(m,*[(x,3,-1) for x in Y]); toz(m,(1,5,-1))
    m.k(1,4,-1,T); m.k(0,5,-1,T); m.k(2,5,-1,T); m.k(0,4,-1,'redstone_wall_torch[facing=west,lit=true]'); m.k(2,4,-1,'redstone_wall_torch[facing=east,lit=true]')
    for x,yn in ((0,'west'),(2,'east')): m.k(x,6,2,FC('stone_stairs',yn,half='top',shape='straight'))
    m.k(1,6,2,'smooth_stone_slab[type=top]'); m.k(1,5,2,'spruce_trapdoor[facing=south,half=bottom,open=true]'); m.k(1,9,3,'wall_torch[facing=south]'); m.d(0,5,6,0,6,6,T)
    for x,h in ((1,'left'),(2,'right')):
        for y,q in ((5,'lower'),(6,'upper')): m.k(x,y,6,FC('oak_door','north',half=q,hinge=h,open='true'))
    m.d(-1,11,-8,3,11,9,T); m.d(-1,12,-17,3,12,-9,T); m.d(-1,12,10,3,12,18,T)  # toplama oluğu
    for x in (-1,3): m.d(x,12,-17,x,14,18,T); m.d(x,15,-16,x,15,17,FC('stone_stairs','east' if x==3 else 'west',half='bottom',shape='straight'))
    for z in (-17,18): m.d(-1,13,z,3,14,z,T)
    m.d(0,7,0,2,12,1,'water[level=8]')
    for x in Y:
        m.k(x,11,0,'water[level=8]'); m.k(x,11,1,'water[level=8]')
        for i in range(8):  # i: oluğun ucundan uzaklık
            a=0 if i==0 or (i==1 and x==2) else i-(x==2)
            for z in (17-i,-16+i): m.k(x,13,z,f'water[level={a}]' if a else 'water')
            b=i+2-x
            if b<8:
                for z in (9-i,-8+i): m.k(x,12,z,f'water[level={b or 8}]')
    m.k(2,13,9,'water[level=7]'); m.k(2,13,-8,'water[level=7]')
    for y in range(14,18): m.cev(-18,y,-17,20,y,18,T)
    for s in (0,1):  # iki kabarcık havuzu
        X=(lambda x:x) if not s else (lambda x:2-x); a,b=X(4),X(19)
        m.d(a,-122,-16,b,-122,17,'soul_sand'); m.d(a,-121,-16,b,15,17,'bubble_column[drag=false]')
        for z in range(-16,18):
            for x in range(3,20):
                if x!=11: l=19-x if x>11 else 8 if x==10 else 10-x; m.k(X(x),16,z,f'water[level={l}]' if l else 'water')
            G=lambda yn: f'oak_fence_gate[facing={yn},open=true]'; yn='west' if not s else 'east'
            m.k(X(11),16,z,G(yn)); m.k(X(12),17,z,G(yn)); m.k(X(11),17,z,'water'); m.k(X(10),17,z,'water[level=1]')
    m.d(-18,18,-17,20,18,18,SL)
    for x in range(-32,35):  # doğmayı engelleyen 14 blokluk saçak, köşeleri çapraz
        for z in range(-31,33):
            dx=max(-18-x,x-20,0); dz=max(-17-z,z-18,0)
            if (dx or dz) and dx+dz<=(15 if dx and dz else 14): m.k(x,16,z,SL)
    m.e('player',1,5,3,2); m.e('drowned',0,7,0); m.e('drowned',2,7,1,1); m.e('drowned',8,14,3); m.e('drowned',-8,14,-6)

@f('seker-kamisi',t='benzer',y='RBLXPumpkin',n='Tasarımcının tek kamışlık modülünden 10.240 tane, karttaki gibi 160 bölüm hâlinde dizildi. Dizilişi ve toplama hattını biz ekledik')
def _(m):  # 10 kat x 8 sıra x 2 yan; her bölümde karşılıklı iki sıra, 64 kamış
    r=random.Random(4); O='oak_leaves[distance=7,persistent=true,waterlogged=true]'; B='stone_bricks'
    for x in range(68):
        orta=32<=x<=35
        for s in range(8):
            for z,a,yn in ((s*10+3,-1,'south'),(s*10+4,1,'north')):  # z: kamış, a: makinenin yönü
                if orta:
                    if x in (32,35):
                        m.d(x,2,z,x,67,z,FC('hopper','down'))
                    continue
                for k in range(10):
                    y=k*7+4; m.k(x,y,z,FC('hopper','east' if x<32 else 'west')); m.k(x,y+1,z,'mud'); m.k(x,y+2,z,'sugar_cane')
                    if r.random()<.5: m.k(x,y+3,z,'sugar_cane')
                    m.k(x,y+1,z+a,O); m.k(x,y+2,z+a,B); m.k(x,y+3,z+a,FC('piston',yn)); m.k(x,y+4,z+a,FC('observer',yn)); m.k(x,y+3,z+2*a,'note_block'); m.k(x,y+4,z+2*a,B)
    for s in range(8):
        for x,q in ((32,'west'),(35,'east')): sandik(m,x,1,s*10+3,x,s*10+4,q)
    m.d(31,0,0,36,0,76,'smooth_stone')
    for k in range(10): m.d(33,k*7+3,0,34,k*7+3,76,'smooth_stone_slab[type=top]')
    for y in range(1,71): m.k(33,y,76,'ladder[facing=north]'); m.k(33,y,77,'smooth_stone')
@f('bazalt',t='video',y='SciSyf')
def _(m):
    T='cyan_concrete'; L='lime_concrete'; O='orange_concrete'; G='white_stained_glass'; Z=lambda d:12-d; B='basalt[axis=x]'  # d: önden arkaya derinlik
    for s in (0,1):
        X=(lambda x:3+x) if not s else (lambda x:17-x); ic='east' if not s else 'west'
        def p(x,r,d,v): m.k(X(x),r+6,Z(d),v)
        for r,x0,a,b in ((7,0,1,7),(5,-1,0,8),(3,-2,-1,9-1),(1,-1,1,7)):  # piston satırı, piston sütunu, üretim aralığı
            a=max(a,0)
            for d in range(a,b+1):
                if d==4 and r!=1: p(x0+2,r,d,'obsidian'); continue
                p(x0,r,d,FC('sticky_piston',ic)); p(x0+1,r,d,'blue_ice')
                for x in range(x0+2,{7:6,5:6,3:6,1:6}[r]-((d*3+r)%4==0)): p(x,r,d,B)
            for d in range(a,b+1): p(x0+2,r-1,d,'soul_soil'); p(x0+3,r-1,d,'obsidian'); p(x0+2,r+1,d,'lava' if d in (a,4,b) else f'lava[level={2*min(abs(4-d),d-a,b-d)}]')
        for d in range(9): p(0,8,d,T); p(1,8,d,G); p(3,8,d,'obsidian'); p(-1,6,d,T); p(0,6,d,G); p(3,6,d,'obsidian'); p(-2,4,d,T); p(-1,4,d,G); p(0,2,d,'soul_soil' if d!=4 else G)
        for d in range(1,8): p(-2,1,d,T)
        for d in (0,8): p(2,8,d,G); p(2,7,d,'obsidian'); p(1,2,d,G); p(2,2,d,'obsidian'); p(2,6,d,'soul_soil')
        for d in (-1,9): p(1,6,d,G); p(0,4,d,G)
        for x,r,d in ((0,8,9),(-1,7,9),(-2,6,9),(-3,5,9),(-3,5,8),(-3,3,7),(-3,2,6)): p(x,r,d,T)
        toz(m,*[(X(0),15,Z(d)) for d in range(10)],(X(-1),14,Z(9)),*[(X(-1),13,Z(d)) for d in range(9)],(X(-2),13,Z(9)),(X(-3),12,Z(9)),(X(-3),12,Z(8)),*[(X(-2),11,Z(d)) for d in range(9)],(X(-3),10,Z(7)),(X(-3),9,Z(6)),*[(X(-2),8,Z(d)) for d in range(1,8)])
        m.k(X(0),14,Z(10),L); m.k(X(0),15,Z(10),FC('repeater','north',delay=2))
    for x in range(3,18):  # yeşil ana hat, ortası bir blok yüksek
        if x not in (8,9): m.k(x,14,Z(11),L)
        if 8<=x<=10: m.k(x,15,Z(11),L)
    toz(m,*[(x,16 if 8<=x<=10 else 15,Z(11)) for x in range(3,18)])
    for x,d,yn in ((8,11,'west'),(9,11,'west'),(10,12,'south'),(9,13,'east'),(8,13,'east'),(7,12,'north')): m.k(x,13,Z(d),L); m.k(x,14,Z(d),FC('repeater',yn,delay=4))  # tekrarlayıcı saati
    m.k(7,14,Z(13),L); m.k(10,14,Z(13),L); m.k(10,14,Z(14),FC('observer','north')); m.k(10,15,Z(13),'slime_block'); m.k(10,15,Z(14),'slime_block'); m.k(10,16,Z(13),FC('sticky_piston','down')); m.k(10,17,Z(13),'lever[face=floor,facing=east,powered=false]')
    m.k(12,15,Z(12),'target'); m.k(12,16,Z(12),FC('dropper','up')); m.k(12,17,Z(12),FC('hopper','east')); m.k(13,17,Z(12),FC('hopper','down')); m.k(13,16,Z(12),FC('hopper','west'))  # TNT sayacı
    m.k(12,15,Z(13),O); m.k(12,16,Z(13),FC('comparator','south')); m.k(12,16,Z(14),O); m.k(12,17,Z(14),'redstone_torch[lit=true]'); m.k(12,18,Z(14),O); m.k(12,19,Z(14),'redstone_torch[lit=false]')
    m.d(13,16,Z(14),16,16,Z(15),O); toz(m,(13,17,Z(14)),(13,17,Z(15)),(16,17,Z(14)),(16,17,Z(15)))
    for x in (14,15): m.k(x,17,Z(14),FC('comparator','west')); m.k(x,17,Z(15),FC('comparator','east'))
    m.k(12,20,Z(14),FC('sticky_piston','south')); m.k(12,20,Z(13),FC('observer','north')); m.d(12,21,Z(4),12,21,Z(13),O); toz(m,*[(12,22,Z(d)) for d in (4,5,6,7,8,12,13)])
    for d in (9,10,11): m.k(12,22,Z(d),FC('repeater','north',delay=4))
    m.k(11,21,Z(4),FC('dispenser','west')); m.d(10,19,Z(4),10,21,Z(4),'powder_snow'); m.d(9,19,Z(4),9,21,Z(4),G); m.d(10,19,Z(3),10,21,Z(3),G); m.d(10,19,Z(5),10,21,Z(5),G)
    g='light_blue_stained_glass'; m.d(4,0,Z(10),16,0,Z(-2),g); m.cev(4,1,Z(10),16,1,Z(-2),g); m.d(5,1,Z(9),15,1,Z(-1),'water')
    for x in (4,16):
        for d in (-2,10): m.k(x,2,Z(d),g)
    for x in (9,10,11): m.k(x,0,Z(4),FC('hopper','east' if x<10 else 'west' if x>10 else 'down'))
    m.k(10,-1,Z(4),FC('hopper','south')); sandik(m,10,-1,Z(3),11,Z(3),'south')
@f('kirik-tas',t='video',y='SciSyf')
def _(m):
    O='obsidian'; G='white_stained_glass'; T='cyan_concrete'; S='quartz_stairs'
    for y in range(9):  # 9 eş kat: 8 su merdiveni, 12 obsidyen, 4 lav, 8 kırık taş
        for i in range(1,6):
            for x,z,yn,gx,gz in ((i,0,'south',i,-1),(i,6,'north',i,7),(0,i,'east',-1,i),(6,i,'west',7,i)):
                if i%2: m.k(x,y,z,O)
                else: m.k(x,y,z,FC(S,yn,half='bottom',shape='straight',waterlogged='true')); m.k(gx,y,gz,G)
        for x in (1,5):
            for z in (1,5): m.k(x,y,z,'lava' if y==8 else 'lava[level=8]')
        for a in (2,4):
            for b in (1,5): m.k(a,y,b,'cobblestone'); m.k(b,y,a,'cobblestone')
    for x in (1,5):
        for z in (1,5): m.k(x,-1,z,O)
    for a in (2,4):
        for b in (1,5): m.k(a,9,b,FC('piston','down')); m.k(b,9,a,FC('piston','down'))
    m.cev(1,10,1,5,10,5,T); toz(m,*[(x,11,z) for x in range(1,6) for z in range(1,6) if x in(1,5) or z in(1,5)],*[(x,12,1) for x in range(6,10)])
    m.d(6,11,1,9,11,1,T); m.k(10,12,1,T); m.k(10,13,1,FC('observer','up')); m.k(10,14,1,FC('piston','down'))  # kuleye inen hat
    m.d(3,12,3,3,14,3,'powder_snow'); m.k(2,14,3,G); m.k(3,14,2,G); m.k(3,14,4,G); m.k(4,14,3,FC('dispenser','west')); m.k(5,14,3,T)
    m.k(6,14,2,FC('observer','east')); m.k(7,14,2,FC('sticky_piston','west'))
    for x,z in ((8,2),(8,5),(10,5),(10,2)): m.k(x,14,z,T)
    for x,z,yn in ((8,4,'north'),(8,3,'north'),(9,5,'west'),(10,3,'south'),(10,4,'south'),(9,2,'east')): m.k(x,13,z,T); m.k(x,14,z,FC('repeater',yn,delay=4))
    m.k(9,14,1,FC('sticky_piston','east')); m.k(13,14,1,FC('sticky_piston','west')); m.k(9,14,-1,T); m.k(13,14,-1,T)
    for x,z,yn in ((9,0,'north'),(10,-1,'west'),(11,-1,'west'),(12,-1,'west'),(13,0,'north')): m.k(x,13,z,T); m.k(x,14,z,FC('repeater',yn,delay=4))
    m.k(8,16,5,FC('piston','down')); m.k(9,16,5,FC('observer','east')); m.k(10,16,5,'note_block'); m.k(10,15,5,FC('observer','up')); m.k(10,16,4,FC('observer','south'))
    for x,y,z in ((10,16,3),(10,16,2),(9,16,2),(9,15,1)): m.k(x,y,z,'light_gray_concrete')
    toz(m,(10,17,3),(10,17,2),(9,17,2),(9,16,1))
    P='polished_andesite'; m.d(-2,-6,-2,8,-6,8,P); m.cev(-2,-5,-2,8,-5,8,P); m.d(-1,-5,-1,7,-5,7,'water'); m.k(3,-6,3,FC('hopper','south')); m.k(3,-6,4,FC('hopper','south'))
    for z in range(5,9): m.k(3,-6,z,FC('hopper','south'))
    sandik(m,3,-6,9,4,9,'south')
    for x in (-2,8):
        for z in (-2,8): m.k(x,-4,z,P); m.k(x+(1 if x<0 else -1),-4,z,P); m.k(x,-4,z+(1 if z<0 else -1),P); m.k(x+(1 if x<0 else -1),-4,z+(1 if z<0 else -1),'water')
@f('koyu-mese',t='video',y='SciSyf')
def _(m):
    F0=4; g='light_blue_stained_glass'; B='light_blue_concrete'; L='lime_concrete'; I='iron_block'; O='obsidian'; R='red_stained_glass'
    m.d(6,F0,-4,15,F0,5,g); m.cev(6,F0+1,-4,15,F0+1,5,g)
    for x in (10,11):
        for z in (0,1): m.k(x,F0,z,'dirt'); m.k(x,F0-1,z,FC('sticky_piston','up')); m.d(x,F0+1,z,x,F0+8,z,'dark_oak_log[axis=y]')
    r=random.Random(2)
    for y,q0 in ((7,4.4),(8,5.1),(9,4.3),(10,2.4)):  # ağacın tepesi her büyümede değişir
        for x in range(5,17):
            for z in range(-5,7):
                q=math.hypot(x-10.5,z-.5)
                if q<q0 and (q<q0-.8 or r.random()<.7) and (x,F0+y,z) not in m.c: m.k(x,F0+y,z,'dark_oak_leaves')
    m.k(9,F0+7,1,'dark_oak_log[axis=y]')
    m.k(9,F0+1,1,'oak_leaves'); m.k(8,F0+1,1,FC('observer','east')); m.k(7,F0+1,1,B); m.k(10,F0+1,-1,FC('dispenser','south')); m.k(10,F0+1,-2,FC('observer','north'))
    m.d(4,F0,2,7,F0,2,B); toz(m,*[(x,F0+1,2) for x in range(4,8)]); m.k(3,F0,2,FC('sticky_piston','up')); m.k(3,F0+1,2,FC('observer','up'))
    # huni saati
    m.k(4,F0-1,2,FC('sticky_piston','east')); m.k(5,F0-1,2,'redstone_block'); m.k(7,F0-1,2,FC('sticky_piston','west')); m.k(5,F0-2,2,FC('hopper','east')); m.k(6,F0-2,2,FC('hopper','west'))
    for x,i,yn in ((4,3,'east'),(7,8,'west')): m.k(x,F0-3,2,I); m.k(x,F0-2,2,FC('comparator',yn)); m.k(i,F0-2,2,I); m.k(i,F0-1,2,'redstone_wire')
    m.k(5,F0-1,3,FC('sticky_piston','south',extended='true')); m.k(5,F0-1,4,FC('piston_head','south',type='sticky')); m.k(5,F0-1,5,FC('observer','west')); m.k(6,F0-1,5,L)
    m.d(7,F0-2,5,11,F0-2,5,L); m.d(11,F0-3,1,11,F0-3,4,L); m.k(12,F0-2,0,L); m.k(12,F0-2,1,L); m.k(10,F0-2,1,'target'); m.k(10,F0-2,0,'target')
    toz(m,*[(x,F0-1,5) for x in range(7,12)],*[(11,F0-2,z) for z in range(1,5)],(12,F0-1,0),(12,F0-1,1))
    # TNT oluğu ve obsidyen yuva
    m.d(1,F0+3,1,4,F0+3,1,'glass'); m.d(1,F0+5,1,5,F0+5,1,'glass'); m.d(1,F0+4,0,5,F0+4,0,'glass'); m.d(1,F0+4,2,5,F0+4,2,'glass'); m.k(0,F0+4,1,'glass'); m.k(5,F0+3,1,FC('dispenser','up'))
    for x in range(1,8): m.k(x,F0+4,1,'water' if x==1 else f'water[level={x-1}]')
    m.d(6,F0+3,1,8,F0+3,1,O); m.d(6,F0+5,1,7,F0+5,1,O); m.d(6,F0+4,2,7,F0+4,2,O); m.d(6,F0+4,0,8,F0+4,0,O); m.k(8,F0+4,1,'tnt'); m.k(5,F0+2,1,'target'); m.k(4,F0+2,0,'target'); m.k(4,F0+2,-1,FC('dropper','north'))
    # kabarcıklı bekletme kulesi
    m.k(4,F0,-2,'soul_sand'); m.d(4,F0+1,-2,4,F0+12,-2,'bubble_column[drag=false]')
    for x,z in ((3,-2),(5,-2),(4,-3),(4,-1)):
        for y in range(F0+1,F0+13):
            if (x,y,z) not in m.c: m.k(x,y,z,R)
    T=F0+13; m.k(4,T,-2,'tripwire[east=true,west=true,attached=true]'); m.k(3,T,-2,FC('tripwire_hook','east',attached='true')); m.k(5,T,-2,FC('tripwire_hook','west',attached='true')); m.k(6,T,-2,I); m.k(2,T,-2,I); m.k(1,T,-2,I)
    m.k(1,T+1,-2,FC('repeater','east',delay=2)); m.k(0,T+1,-2,I); m.k(0,T+2,-2,'redstone_wire'); m.k(1,T+2,-2,I); m.k(2,T+2,-2,FC('sticky_piston','east')); m.k(3,T+2,-2,'slime_block'); m.k(3,T+2,-3,'slime_block')
@f('muzik-diski',t='video',y='Shulkercraft',n='Karttaki gibi 4 katlı kuruldu. Çatının 96 blok üstündeki AFK noktası gösterilmedi')
def _(m):  # y=0: en alttaki sandık. Kuyu x=0, z=0; iskelet doğuda, golem batıda
    B='smooth_stone'; C='glass'; KAT=4; Y0=29; cat=Y0+3*KAT
    for i in range(3): sandik(m,0,2-i,i,0,i+1,'west')  # üç çift sandık, her biri bir blok yana kayık
    m.k(0,3,0,FC('hopper','down')); m.k(0,1,0,FC('hopper','south')); m.k(0,0,1,FC('hopper','south')); m.k(0,4,0,'smooth_stone_slab[type=bottom]')
    for y in range(4,26,2):  # bir blok aralıklı 11 halka, düşüş 22 blok
        for x,z in ((1,0),(-1,0),(0,1),(0,-1)): m.k(x,y,z,B)
    m.d(2,4,0,6,4,0,B); m.k(7,3,0,B)  # iskelet tüneli, sonunda bir blok alçak durak
    for z in (-1,1): m.d(0,5,z,7,5,z,C); m.k(7,4,z,C)
    m.d(8,4,0,8,5,0,C); m.d(2,6,0,7,6,0,C); m.e('skeleton',7,4,0,1)
    m.k(-2,5,0,'smooth_stone_slab[type=top]'); m.k(-2,6,0,'smooth_stone_slab[type=bottom]')  # ok golemi vurmasın
    m.k(-8,2,0,B); m.e('iron_golem',-8,3,0,3); H=[(x,z) for x in (-9,-8,-7) for z in (-1,0,1) if (x,z)!=(-8,0)]
    for x,z in H:
        q=','.join(n+'=true' for n,(a,b) in dict(east=(1,0),north=(0,-1),south=(0,1),west=(-1,0)).items() if (x+a,z+b) in H)
        m.d(x,3,z,x,5,z,'spruce_fence['+q+']')
    for x in range(-8,9):  # su tablası: kaynaklar kenarda, ortadaki deliğe akar
        for z in range(-8,9):
            if x or z: u=max(abs(x),abs(z)); m.k(x,26,z,B); m.k(x,27,z,'water'+(f'[level={8-u}]' if u<8 else ''))
    m.cev(-9,27,-9,9,27,9,C)
    for a in (-1,1):
        for b in (-1,1):
            m.k(8*a,28,8*b,'water')
            for x,z in ((9,8),(8,9),(9,9)): m.k(x*a,28,z*b,C)
    cam={(0,-7),(-1,-6),(3,-4),(-4,-3)}  # dört yöne dönen cam direkler
    cam={p for x,z in cam for p in ((x,z),(-z,x),(-x,-z),(z,-x))}
    for y in range(Y0,cat,3):
        for x in range(-7,8):
            for z in range(-7,8):
                if abs(x)+abs(z)>7 or not(x or z): continue
                if (x,z) in cam: m.d(x,y,z,x,y+2,z,C)
                else: m.k(x,y,z,B); m.k(x,y+2,z,FC('spruce_trapdoor','north',half='top'))
        m.k(0,y,0,FC('dispenser','up')); m.k(0,y+2,0,FC('observer','up'))
    m.d(-14,cat,-14,14,cat,14,'smooth_stone_slab[type=bottom]'); m.k(0,cat,0,FC('dispenser','up'))
    m.d(-4,cat+1,0,4,cat+1,1,B); m.k(-4,cat+1,2,B); y=cat+2  # saat: karşılaştırıcı, 13 tekrarlayıcı
    toz(m,(-4,y,0),(0,y,0),(4,y,0),(4,y,1)); m.k(-4,y,1,FC('comparator','south',mode='subtract')); m.k(-4,y,2,FC('lever','north',face='floor'))
    for x in (-3,-2,-1,1,2,3): m.k(x,y,0,FC('repeater','west',delay=4))
    for x in range(-3,4): m.k(x,y,1,FC('repeater','east',delay=4))
    m.k(0,y,0,'redstone_wire[east=side,west=side]'); m.k(-4,y,0,'redstone_wire[east=side,south=side]')
    m.e('creeper',3,Y0+1,2,1); m.e('creeper',-3,Y0+4,-1,3)
def kur(ad):
    m=M(); fn,k=F[ad]; fn(m); return m.c,m.E,k

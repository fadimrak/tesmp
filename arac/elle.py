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

# --- temsili ---
@f('mikro-kakao',t='temsili',y='ihatefallingblocks')
def _(m):
    for x in range(1,6): # basamaklı fırlatıcı sıraları, pistonla itilen kütük, üstünde kakao
        m.k(x,2,5,FC('sticky_piston','up')); m.k(x,3,5,'jungle_log[axis=y]'); m.k(x,4,5,'jungle_log[axis=y]'); m.k(x,5,5,'jungle_log[axis=x]'); m.k(x,6,5,FC('sticky_piston','down'))
        for y in (3,4): m.k(x,y,4,FC('cocoa','south',age=(x+y)%3)); m.k(x,y,3,FC('dispenser','south')); m.k(x,y,2,FC('hopper','south'))
        m.k(x,5,4,FC('dispenser','down')); m.k(x,6,4,FC('observer','north')); m.k(x,5,3,FC('observer','up')); m.k(x,6,3,'cherry_leaves'); m.k(x,7,4,'cherry_leaves'); m.k(x,1,5,'cherry_leaves'); m.k(x,2,4,FC('observer','west')); m.k(x,5,2,FC('hopper','down')); m.k(x,7,5,'white_concrete')
        m.k(x,3,6,FC('observer','south')); m.k(x,4,6,'black_concrete'); m.k(x,5,6,'black_concrete'); m.k(x,6,6,'black_concrete')
    m.d(0,0,0,7,0,6,'white_concrete'); m.d(2,0,2,5,0,4,'white_stained_glass')
    for x in range(1,6): m.k(x,1,0,'powered_rail[shape=east_west,powered=true]')
    for z in range(1,4): m.k(0,1,z,'powered_rail[shape=north_south,powered=true]'); m.k(6,1,z,'powered_rail[shape=north_south,powered=true]')
    for x in range(1,6): m.k(x,1,4,'powered_rail[shape=east_west,powered=true]')
    for x,z,s in ((0,0,'south_east'),(6,0,'south_west'),(0,4,'north_east'),(6,4,'north_west')): m.k(x,1,z,f'rail[shape={s}]')
    for x,z in ((2,0),(6,2),(0,2)): m.e('hopper_minecart',x,1,z)
    for y in (2,3,4): m.k(6,y,5,'white_concrete'); m.k(0,y,5,FC('observer','down'))
    m.k(7,1,3,'white_concrete'); m.k(7,1,4,FC('barrel','up')); m.k(7,2,4,FC('barrel','up')); m.k(6,5,3,FC('crafter','west') if 0 else FC('barrel','west')); m.k(6,6,3,FC('barrel','up')); m.k(6,2,6,'cake'); m.k(6,1,6,'white_concrete'); m.k(6,5,5,'redstone_lamp[lit=true]'); m.k(0,5,4,'redstone_block'); m.k(0,6,5,'cherry_leaves'); m.k(0,7,5,'cherry_leaves')
    m.d(1,1,2,1,1,3,'white_stained_glass'); m.d(5,1,2,5,1,3,'white_stained_glass')
@f('orman-meyvesi',t='temsili',y='ihatefallingblocks')
def _(m):
    O=lambda y:FC('observer',y); T='white_concrete'
    on={(2,8):'redstone_block',(3,8):O('west'),(4,8):FC('dropper','down'),(5,8):'redstone_block',(2,7):FC('sticky_piston','east'),(4,7):FC('sticky_piston','down'),(5,7):T,(1,6):'cherry_leaves',(0,5):FC('barrel','up'),(1,5):FC('hopper','down'),(2,5):FC('hopper','west'),(3,5):FC('hopper','west'),(4,5):FC('hopper','west'),(5,5):FC('barrel','up'),(1,4):O('up'),(2,4):FC('sticky_piston','west'),(3,4):T,(4,4):T,(5,4):'redstone_lamp[lit=true]',(0,3):FC('sticky_piston','up'),(1,3):T,(2,3):O('west'),(3,3):O('down'),(4,3):O('up'),(1,2):O('up'),(2,2):O('up'),(3,2):O('up'),(4,2):O('up'),(5,2):FC('sticky_piston','west'),(1,1):'note_block',(2,1):FC('piston','north'),(4,1):'azalea_leaves'}
    for (x,y),v in on.items(): m.k(x,y,3,v)
    for x,y in ((3,5),(4,5)): m.k(x,y-0,2,FC('hopper','south'))
    m.k(3,2,1,'grass_block'); m.k(3,3,1,'sweet_berry_bush[age=3]'); m.k(2,3,1,FC('dispenser','east')); m.k(4,3,1,FC('dispenser','west')); m.k(3,4,1,'glass'); m.e('fox',3,5,1,0); m.k(3,3,2,O('south')); m.k(2,3,2,'white_concrete'); m.k(3,2,2,T)
    m.d(2,5,0,4,6,0,'glass'); m.d(2,5,1,2,6,1,'glass'); m.d(4,5,1,4,6,1,'glass'); m.k(3,7,1,'smooth_stone_slab[type=bottom]'); m.e('armor_stand',3,7.5,1,0); m.k(2,4,1,FC('hopper','down')); m.k(4,4,1,FC('hopper','down')); m.k(5,4,1,FC('hopper','west')); m.k(5,5,1,FC('crafter','west') if 0 else FC('barrel','west')); m.k(5,6,1,'cherry_leaves')
    m.k(5,2,1,'iron_door[facing=east,half=lower,hinge=left,open=false]'); m.k(5,3,1,'iron_door[facing=east,half=upper,hinge=left,open=false]'); m.k(5,1,1,O('up')); m.k(5,0,1,T); m.k(3,1,1,FC('sticky_piston','up')); m.k(3,0,1,'redstone_block'); m.k(2,1,1,T); m.k(2,2,1,O('west')); m.k(4,1,1,O('north')); m.k(4,2,1,T); m.k(1,0,3,'lever[face=ceiling,facing=north]'); m.k(1,3,2,'redstone_wall_torch[facing=west]'); m.k(1,2,1,'cherry_leaves')
@f('damla-yapragi',t='temsili',y='ihatefallingblocks')
def _(m):
    T='white_concrete'
    for i,b in enumerate(('mud','farmland[moisture=0]','dirt')):
        x=3+i; m.k(x,2,4,'slime_block'); m.k(x,3,4,b); h=(6,7,5)[i]; m.d(x,4,4,x,h-1,4,FC('big_dripleaf_stem','north')); m.k(x,h,4,FC('big_dripleaf','north'))
        for z,y,o in ((3,'south',2),(5,'north',6)):
            m.d(x,4,z,x,5,z,FC('dispenser',y)); m.d(x,4,o,x,5,o,FC('hopper',y)); m.k(x,3,z,FC('observer','up')); m.k(x,2,z,FC('bell','north',attachment='ceiling')); m.k(x,2,o,T); m.k(x,3,o,'cherry_leaves')
    m.k(2,2,4,FC('sticky_piston','east')); m.k(6,2,4,FC('sticky_piston','west')); m.k(1,2,4,'redstone_block'); m.k(7,2,4,T); toz(m,(7,3,4)); m.k(6,3,4,FC('observer','east')); m.k(2,3,4,'cherry_leaves')
    m.d(2,4,3,2,5,3,T); m.d(2,4,5,2,5,5,T); m.k(2,4,4,'glass'); m.k(6,4,4,'glass'); m.d(6,4,3,6,5,3,FC('observer','down')); m.d(6,4,5,6,5,5,FC('observer','down')); m.k(6,6,3,'redstone_lamp[lit=true]'); m.k(6,6,5,'redstone_lamp[lit=true]')
    m.e('oak_chest_boat',3,6,2,3); m.k(4,7,2,FC('crafter','down') if 0 else FC('barrel','down')); m.k(5,6,2,FC('hopper','west')); m.k(5,7,2,FC('barrel','up')); m.k(5,6,6,FC('hopper','west')); m.k(4,6,6,FC('hopper','west')); m.k(3,6,6,FC('hopper','down')); m.k(5,7,6,FC('barrel','up'))
    m.d(1,1,2,1,1,6,T); m.k(1,2,3,FC('repeater','south')); m.k(1,2,2,'redstone_torch'); toz(m,(1,2,5),(1,2,6)); m.k(3,1,4,FC('hopper','west')); m.k(4,1,4,FC('hopper','west')); m.k(5,1,4,FC('hopper','west')); m.k(2,1,4,FC('hopper','down')); m.k(2,0,4,FC('barrel','up')); m.e('player',7,4,4,1)
@f('ametist',t='temsili')
def _(m):
    r=random.Random(8); R=lambda x,y,z: math.dist((x,y,z),(8,8,8)); ic=set()
    for x in range(17):
        for y in range(17):
            for z in range(17):
                q=R(x,y,z)+r.random()*.3
                if z>11 and x>3: continue  # jeot önden açık
                if 7.2<q<=8.2: m.k(x,y,z,'smooth_basalt')
                elif 6.2<q<=7.2: m.k(x,y,z,'calcite')
                elif 5.2<q<=6.2: m.k(x,y,z,'budding_amethyst' if r.random()<.18 else 'amethyst_block')
                elif q<=5.2: ic.add((x,y,z))
    for x,y,z in sorted(ic):
        for a,b,c,n in ((0,-1,0,'up'),(0,1,0,'down'),(-1,0,0,'east'),(1,0,0,'west'),(0,0,-1,'south')):
            if m.c.get((x+a,y+b,z+c))=='budding_amethyst' and r.random()<.8: m.k(x,y,z,FC(r.choice(['amethyst_cluster','amethyst_cluster','large_amethyst_bud','medium_amethyst_bud']),n)); break
    for y in range(3,14,3): # kristalleri kıran slime piston kolları
        for z in (5,8,11):
            m.k(-2,y,z,FC('sticky_piston','east')); m.k(-1,y,z,'slime_block'); m.k(-3,y,z,FC('observer','west')); m.k(-2,y+1,z,FC('observer','up'))
        m.d(-4,y-1,5,-2,y-1,11,'smooth_stone'); toz(m,*[(-4,y,z) for z in range(5,12)])
    for x in range(3,14):
        for z in range(12,16): m.k(x,1,z,f'water[level={min(7,15-z)*2}]' if z<15 else 'water')
    m.d(2,0,11,14,0,16,'smooth_stone')
    for x in range(4,14): m.k(x,0,12,FC('hopper','west'))
    m.k(3,0,12,FC('hopper','south')); sandik(m,3,0,13,2,13,'south'); m.cev(2,1,11,14,1,16,'glass')
@f('yumurta',t='temsili')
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
def govde(m,kat=5):  # endüstri demir modülü: lav havuzu, cam kule, katlarda dört kol
    T='tuff_bricks'; m.d(0,3,0,7,3,7,FC('hopper','north')); m.cev(0,3,0,7,3,7,T); m.cev(0,4,0,7,4,7,'glass'); m.cev(0,5,0,7,5,7,T)
    for x in (0,7):
        for z in (0,7): m.d(x,0,z,x,5,z,T)
    m.d(1,4,1,6,4,6,'warped_fence_gate[facing=north,open=true]'); m.d(1,5,1,6,5,6,'lava'); m.cev(0,6,0,7,6+kat*9,7,'glass'); m.k(3,2,3,FC('hopper','down')); m.k(3,1,3,FC('hopper','north')); sandik(m,3,1,2,4,2,'north'); m.k(3,0,3,T)
    for k in range(kat):
        y=12+k*9
        for x in range(1,7):
            for z in (0,7): m.k(x,y+1,z,None); m.k(x,y+2,z,None); m.k(x,y+3,z,None)
            for x2 in (0,7):
                for h in (1,2,3): m.k(x2,y+h,x,None)
        def kol(don):
            def q(a,yy,b,v): # a: gövdeden uzaklık, b: kol genişliği
                x,z=[(7+a,b),(b,7+a),(-a,7-b),(7-b,-a)][don]; m.k(x,yy,z,v)
            yn=['west','north','east','south'][don]; YE='east_west' if don%2==0 else 'north_south'
            for a in range(1,16):
                for b in range(0,8):
                    q(a,y,b,'packed_ice' if a in (4,7) and 0<b<7 else T)
                    if b in (0,7) or a==15: q(a,y+1,b,T)
                    elif a in (4,7): q(a,y+1,b,FC('warped_fence_gate',yn,open='true'))
            for a in range(10,15):
                for b in range(1,7):
                    for h in (1,2,3): q(a,y-h,b,T if a in(10,14) or b in(1,6) or h==3 else None)
            for b in (2,3,4): q(12,y-2,b,FC('white_bed',yn,part='foot')); q(11,y-2,b,FC('white_bed',yn,part='head'))
            for i,b in enumerate((2,3,4)): x,z=[(7+13,b),(b,7+13),(-13,7-b),(7-b,-13)][don]; m.e('villager',x,y-2,z,(don+1)%4)
            q(12,y,4,'oak_trapdoor[facing=north,half=top,open=true]'); x,z=[(20,5),(5,20),(-13,2),(2,-13)][don]; q(13,y,5,None); m.e('zombie',x,y-1,z,(don+1)%4)
        for d in range(4): kol(d)
@f('endustri-demir',t='temsili',y='KelpMC')
def _(m):
    for i,(dx,dz) in enumerate(((0,0),(44,0),(0,44),(44,44))):
        g=M(); govde(g); m.ekle(g,dx,0,dz)
    for z in range(8,44): m.k(3,0,z,'blue_ice'); m.k(47,0,z,'blue_ice')
    for x in range(8,44): m.k(x,0,25,'blue_ice')
    for i in range(6):
        for y in range(4): sandik(m,20+i*2,y,28,21+i*2,28,'south')
@f('bogulmus',t='temsili',y='Fortun8diamond')
def _(m):
    T='smooth_stone'; H=26
    for x0 in (0,22): # iki kabarcık sütunu ve üstündeki iskeleli havuz
        m.d(x0,0,0,x0+16,0,34,'dirt'); m.d(x0+1,0,1,x0+15,0,33,'soul_sand'); m.d(x0+4,1,8,x0+12,H,26,'bubble_column[drag=false]')
        m.d(x0,H+1,0,x0+16,H+1,34,'scaffolding[bottom=false]'); m.d(x0+(0 if x0 else 6),H+2,1,x0+(10 if x0 else 16),H+2,33,'water[level=2]'); g=x0+(11 if x0 else 5); m.d(g,H+2,1,g,H+2,33,'oak_fence_gate[facing=east,open=true]'); m.d(g,H+3,1,g,H+3,33,'oak_leaves')
        a,b=(x0+12,x0+16) if x0 else (x0,x0+4); m.d(a,H+2,1,b,H+2,33,'water')
    m.cev(-1,H+1,-1,39,H+4,35,T); m.d(17,H,0,21,H,34,T); m.d(17,H+1,0,17,H+2,34,T); m.d(21,H+1,0,21,H+2,34,T)
    for z in range(0,35):
        for x in (18,19,20): m.k(x,H+1,z,'water' if z in (0,34) else f'water[level={min(7,abs(17-z)and (17-abs(17-z))//2)}]'); 
    m.d(18,H-8,16,20,H+1,17,None); m.cev(16,H-9,12,22,H,20,T); m.d(17,H-9,13,21,H-9,19,T); m.d(18,H-7,16,20,H,17,'water[level=8]')
    for x in (18,19,20):
        m.k(x,H-8,16,'campfire[facing=south,lit=true]'); m.k(x,H-8,17,'campfire[facing=south,lit=true]'); m.k(x,H-9,16,FC('hopper','south')); m.k(x,H-9,17,FC('hopper','down')); m.k(x,H-10,17,FC('chest','south',type='single')); m.k(x,H-11,17,FC('hopper','north')); m.k(x,H-11,16,FC('dropper','down'))
    m.d(17,H-8,18,21,H-5,18,'glass'); m.d(18,H-8,18,20,H-8,18,'smooth_stone_slab[type=bottom]'); m.e('player',19,H-8,19,2); m.e('drowned',18,H-6,16); m.e('drowned',20,H-6,17); m.e('drowned',5,H+2,12); m.e('drowned',34,H+2,22)
    m.d(-2,H+5,-2,40,H+5,36,'smooth_stone_slab[type=bottom]')

# --- senin indireceğin 10 farm: dosya gelene kadar temsili ---
def yosun(m,x0,y0,z0): # taş jeneratörü + yosun + gübre varili modülü, 7x9x9
    T='smooth_stone'; m.d(x0,y0,z0,x0+6,y0,z0+8,T)
    for z in range(1,8): m.k(x0,y0+1,z0+z,FC('sticky_piston','east')); m.k(x0-0,y0+2,z0+z,FC('observer','up'))
    m.d(x0+1,y0+1,z0+2,x0+5,y0+1,z0+6,'moss_block'); m.k(x0+3,y0+1,z0+1,'water'); m.k(x0+3,y0+1,z0+7,'lava'); m.k(x0+3,y0+1,z0+4,'stone'); m.d(x0+2,y0+1,z0+6,x0+4,y0+1,z0+6,'stone')
    r=random.Random(x0*7+y0*13+z0)
    for x in range(1,6):
        for z in range(2,7): m.k(x0+x,y0+2,z0+z,r.choice(['moss_carpet','azalea','short_grass','short_grass','flowering_azalea',None]))
    m.k(x0+3,y0,z0+4,FC('dispenser','up'))
    for z in range(1,8): m.k(x0+6,y0+1,z0+z,FC('hopper','south' if z<7 else 'down')); m.k(x0+6,y0+2,z0+z,'water[level=%d]'%min(7,z) if z>1 else 'water')
    m.d(x0+6,y0+3,z0+1,x0+6,y0+3,z0+7,'glass'); m.k(x0+6,y0,z0+7,'composter[level=6]'); m.k(x0+6,y0-1,z0+7,FC('hopper','north')); m.k(x0+6,y0-1,z0+6,FC('dropper','up')); m.k(x0+5,y0-1,z0+7,FC('barrel','up'))
    m.d(x0+1,y0+4,z0+2,x0+5,y0+4,z0+6,'white_stained_glass'); m.cev(x0+1,y0+3,z0+1,x0+5,y0+3,z0+7,'white_stained_glass'); toz(m,*[(x0-0,y0+3,z0+z) for z in range(1,8)])
@f('kemik-tozu',t='temsili')
def _(m):
    for i in range(6): yosun(m,(i%2)*8,1+(i//2)*9,0); yosun if 0 else None
    for i in range(6): m.d((i%2)*8+1,(i//2)*9+1,9,(i%2)*8+5,(i//2)*9+1,9,'smooth_stone')
    for x in (6,14):
        for y in range(0,27): (x,y,9) in m.c or m.k(x,y,9,'scaffolding[bottom=false]') if y else m.k(x,0,9,'smooth_stone')
    for i in range(3): sandik(m,2+i*4,0,10,3+i*4,10,'south')
def pirozom(m,x0,y0,z0,n=9):
    m.d(x0,y0,z0,x0+n+1,y0,z0+n+1,'prismarine_bricks'); m.cev(x0,y0+1,z0,x0+n+1,y0+4,z0+n+1,'glass'); C=['tube','brain','bubble','fire','horn']
    for x in range(1,n+1):
        for z in range(1,n+1): m.k(x0+x,y0+1,z0+z,C[(x//3+z//3)%5]+'_coral_block'); m.k(x0+x,y0+2,z0+z,f'sea_pickle[pickles={1+(x*3+z*5)%4},waterlogged=true]'); m.k(x0+x,y0+3,z0+z,'water')
    o=(n+1)//2; m.k(x0+o,y0+1,z0+o,FC('dispenser','up')); m.k(x0+o,y0+2,z0+o,'water')
    for z in range(1,n+1): m.k(x0-1,y0+2,z0+z,FC('sticky_piston','east')); m.k(x0-1,y0+3,z0+z,FC('observer','up')); m.k(x0+n+2,y0+1,z0+z,FC('hopper','south'))
    sandik(m,x0+n+2,y0+1,z0+n+1,x0+n+1+0,z0+n+1,'south') if 0 else m.k(x0+n+2,y0+1,z0+n+1,FC('chest','south',type='single')); toz(m,*[(x0-1,y0+4,z0+z) for z in range(1,n+1)])
@f('pirozom-toz',t='temsili')
def _(m):
    for i in range(5): yosun(m,i*9,1,0)
    m.d(0,-1,10,45,-1,11,'smooth_stone')
    for x in range(0,45): m.k(x,0,10,FC('hopper','east')); m.k(x,0,9,'smooth_stone')
    for i in range(2): pirozom(m,4+i*22,0,14,13)
    for x in (12,34): m.d(x,0,11,x,0,13,FC('hopper','south'))
@f('seker-kamisi',t='temsili')
def _(m):
    T='smooth_stone'
    for k in range(10):
        y=k*7+2
        for r in range(8):
            z=r*9+3
            for x0,x1 in ((0,32),(35,67)):
                m.d(x0,y-1,z-2,x1,y-1,z+2,T); m.d(x0,y,z,x1,y,z,'mud'); m.d(x0,y,z+1,x1,y,z+1,'water'); m.d(x0,y,z+2,x1,y+3,z+2,'glass'); m.d(x0,y+1,z,x1,y+2,z,'sugar_cane'); m.d(x0,y,z-1,x1,y+1,z-1,T)
                m.d(x0,y+2,z-1,x1,y+2,z-1,FC('piston','south')); m.d(x0,y+3,z-1,x1,y+3,z-1,FC('observer','south')); m.d(x0,y+2,z-2,x1,y+2,z-2,T); m.d(x0,y+3,z-2,x1,y+3,z-2,'redstone_wire[east=side,west=side]')
                m.d(x0,y-2,z,x1,y-2,z,'powered_rail[shape=east_west,powered=true]'); m.e('hopper_minecart',x0+9+r,y-2,z)
            m.d(33,y-2,z,34,y-2,z,FC('hopper','down'))
    m.d(33,0,0,34,0,73,'packed_ice'); m.d(33,1,0,34,72,0,'glass'); m.d(32,0,74,35,3,76,FC('barrel','south')); m.d(30,1,74,31,2,76,FC('crafter','up') if 0 else FC('barrel','up'))
    for x in (0,67):
        for z in (0,73): m.d(x,0,z,x,72,z,T)
@f('mega-kaktus',t='temsili')
def _(m):
    X,Z=48,42
    for k in range(5):
        y=5+k*7
        for x in range(0,X,4):
            for z in range(0,Z,2):
                x2=x+(z//2%2)*2; m.k(x2,y,z,'sand'); m.k(x2,y+1,z,'cactus'); m.k(x2,y+2,z,'cactus') if z%4 else None; m.k(x2+1,y+2,z,'glass'); m.k(x2,y-1,z,'smooth_stone_slab[type=top]')
        for x in range(1,X+1,8): m.d(x,y+3,0,x,y+3,Z,'glass')
        for x in (-1,X+3): m.d(x,y-1,-1,x,y+5,Z+1,'glass')
    for x in (-1,X+3):
        for z in (-1,Z+1): m.d(x,0,z,x,40,z,'smooth_stone')
    m.d(0,0,0,X+2,0,Z,'smooth_stone')
    for x in range(0,X+3): m.d(x,1,0,x,1,Z,'water'+(f'[level={min(7,abs(24-x)//4)}]' if abs(24-x)<20 else '')) if x not in(24,) else m.d(x,0,0,x,0,Z,FC('hopper','south'))
    m.cev(-1,0,-1,X+3,2,Z+1,'glass'); sandik(m,24,0,Z+2,25,Z+2,'south')
    for y in range(4): sandik(m,20,y,Z+3,21,Z+3,'south'); sandik(m,27,y,Z+3,28,Z+3,'south')
@f('kar-topu',t='temsili')
def _(m):
    T='smooth_stone'
    for k in range(4):
        y=k*6+1
        for s in range(3):
            x0=s*9
            for j in range(11):
                z=j*6; m.d(x0,y,z,x0+4,y,z+4,T)
                for q in ((1,2),(3,2),(2,1),(2,3)): m.k(x0+q[0],y+1,z+q[1],'snow[layers=1]')
                m.k(x0+2,y,z+2,'snow_block'); m.k(x0,y+1,z+2,FC('sticky_piston','east')); m.k(x0,y+2,z+2,FC('observer','up')); m.e('snow_golem',x0+2,y+1,z+2,j%4)
                m.k(x0+2,y+1,z,'glass'); m.k(x0+2,y+1,z+4,'glass'); m.k(x0+2,y+2,z,'glass'); m.k(x0+2,y+2,z+4,'glass'); m.k(x0+4,y+1,z+2,'glass')
            m.d(x0+3,y-1,0,x0+3,y-1,64,FC('hopper','south')); toz(m,*[(x0,y+1,z) for z in range(0,65) if z%6!=2]) if 0 else None
    for s in range(3): sandik(m,s*9+3,0,65,s*9+2,65,'south'); m.d(s*9+3,1,65,s*9+3,18,65,FC('hopper','down'))
@f('koylu-bugday',t='temsili')
def _(m):
    P='oak_planks'; m.d(0,0,0,10,0,10,P); m.d(1,1,1,9,1,9,'farmland[moisture=7]'); m.d(1,2,1,9,2,9,'wheat[age=7]'); m.k(5,1,5,'water'); m.k(5,2,5,'composter[level=0]'); m.k(5,3,5,'lantern'); m.cev(0,1,0,10,1,10,P); m.cev(0,2,0,10,4,10,'glass')
    for x in (0,10):
        for z in (0,10): m.d(x,1,z,x,4,z,'stripped_oak_log[axis=y]')
    m.d(0,5,0,10,5,10,'oak_slab[type=bottom]'); m.d(2,5,2,8,5,8,'glass'); m.k(4,1,9,FC('hopper','south')); m.k(4,1,10,FC('hopper','south')); m.k(6,1,9,FC('hopper','south')); m.k(6,1,10,FC('hopper','south')); m.d(4,2,9,6,2,9,None)
    m.d(2,0,11,8,0,14,P); sandik(m,4,1,11,5,11,'south'); m.k(6,1,11,FC('chest','south',type='single')); m.k(2,1,11,'white_bed[facing=west,part=foot]'); m.k(1,1,11,'white_bed[facing=west,part=head]'); m.k(1,0,11,P); m.k(8,1,11,'lantern'); m.e('villager',5,2,8,0); m.e('villager',5,2,3,2) if 0 else None
@f('bal-petegi',t='temsili')
def _(m):
    T='smooth_stone'
    for k in range(4):  # 4 kat x 2 sıra x 55 kovan = 440
        y=k*6
        for z0,ic,yon,a in ((0,1,'south','north'),(9,-1,'north','south')):
            z=lambda n:z0+n*ic
            m.d(0,y,z(0),54,y,z(4),T); m.d(0,y+1,z(1),54,y+1,z(1),FC('beehive',yon,honey_level=5)); m.d(0,y+1,z(0),54,y+1,z(0),FC('observer',yon)) if 0 else None
            m.d(0,y+2,z(1),54,y+2,z(1),FC('dispenser','down')); m.d(0,y+1,z(0),54,y+1,z(0),FC('comparator',yon)); m.d(0,y+2,z(0),54,y+2,z(0),T); m.d(0,y+3,z(0),54,y+3,z(0),'redstone_wire[east=side,west=side]'); m.d(0,y+3,z(1),54,y+3,z(1),FC('hopper','east'))
            m.d(0,y,z(2),54,y,z(2),FC('hopper','east')); m.d(0,y,z(3),54,y,z(3),'grass_block')
            for x in range(55): m.k(x,y+1,z(3),['cornflower','poppy','dandelion','allium'][x%4])
            m.d(0,y+1,z(4),54,y+3,z(4),'glass'); m.d(0,y+4,z(1),54,y+4,z(4),'glass')
            for x in range(3,55,6): m.e('bee',x,y+2,z(2),(x//6)%4)
        for x in (-1,55): m.d(x,y,0,x,y+4,9,'glass')
        sandik(m,56,y,2,56,3,'east'); sandik(m,56,y,7,56,6,'east')
@f('bazalt',t='temsili',y='SciSyf')
def _(m):
    L=10
    for s in (0,1):
        X=(lambda x:x) if not s else (lambda x:20-x); ic,di=('east','west') if not s else ('west','east')
        for k in range(3):
            y=4+k*3; o=2-k
            for z in range(L):
                m.k(X(o+1),y+1,z,FC('sticky_piston',ic)); m.k(X(o),y+1,z,FC('observer',di)); m.k(X(o+2),y,z,'soul_soil'); m.k(X(o+2),y+1,z,'basalt[axis=x]'); m.k(X(o+2),y+2,z,'blue_ice'); m.k(X(o+1),y+2,z,'lava'); m.k(X(o),y+2,z,'cyan_stained_glass'); m.k(X(o+1),y,z,'cyan_stained_glass'); m.k(X(o+3),y,z,'obsidian'); m.k(X(o+3),y+2,z,'obsidian')
                for q in range(o+3,8): m.k(X(q),y+1,z,'basalt[axis=x]') if (z+q)%7 else None
        for k in range(3): m.d(X(4-k),4+k*3,-1,X(4-k),6+k*3,-1,'obsidian')
        m.d(X(3),13,-1,X(9),13,-1,'lime_concrete'); toz(m,*[(X(x),14,-1) for x in range(3,10)])
    m.d(4,0,-1,16,0,10,'smooth_stone'); m.d(5,1,0,15,1,9,'water'); m.cev(4,1,-1,16,1,10,'light_blue_stained_glass'); m.k(10,0,9,FC('hopper','south')); sandik(m,10,0,11,11,11,'south')
    m.k(10,13,-1,'lime_concrete'); toz(m,*[(x,14,-1) for x in range(3,18)]); m.d(10,14,-2,10,16,-2,'lime_concrete'); m.k(9,14,-2,FC('repeater','west')); m.k(11,14,-2,FC('repeater','east'))
    m.d(9,17,-2,11,17,-2,'orange_concrete'); m.k(10,18,-1,FC('dispenser','south')); m.k(10,18,-2,FC('hopper','south')); m.k(10,19,-2,FC('chest','south',type='single')); m.d(9,17,0,11,19,0,'white_stained_glass'); m.k(10,17,0,'water[level=8]'); m.k(10,18,0,'water'); m.k(10,17,-1,'orange_concrete'); m.k(10,15,0,'tnt')
@f('kirik-tas',t='temsili',y='SciSyf')
def _(m):
    H=14; C=4.5
    for x in range(-1,11):
        for z in range(-1,11):
            q=math.hypot(x-C,z-C)
            if q<6.3: m.k(x,0,z,'smooth_stone')
            if 4.1<q<5.3:
                a=int((math.atan2(z-C,x-C)+math.pi)/(math.pi/8))%2; m.d(x,3,z,x,3+H,z,'obsidian' if a else 'quartz_block')
            elif 3.1<q<=4.1: 
                for y in range(3,3+H): m.k(x,y,z,['water[level=2]','lava[level=2]','cobblestone','cobblestone'][(y+x)%4])
            elif q<=3.1 and q>1.2: m.d(x,4,z,x,2+H,z,'cobblestone')
    m.d(-1,1,-1,10,1,10,'water'); m.cev(-2,0,-2,11,2,11,'light_blue_stained_glass'); m.cev(0,18,0,9,18,9,'pink_concrete'); toz(m,*[(x,19,z) for x in range(10) for z in (0,9)],*[(x,19,z) for x in (0,9) for z in range(10)])
    for i in range(1,9): m.k(i,18,1,FC('sticky_piston','down')); m.k(i,18,8,FC('sticky_piston','down')); m.k(1,18,i,FC('sticky_piston','down')); m.k(8,18,i,FC('sticky_piston','down'))
    m.d(9,20,4,9,25,4,'pink_concrete'); m.d(5,26,4,9,26,4,'lime_concrete'); m.k(4,26,4,FC('dispenser','down')); m.k(4,27,4,FC('hopper','down')); m.k(4,28,4,FC('chest','south',type='single')); toz(m,*[(x,27,4) for x in range(5,10)]); m.k(4,23,4,'tnt'); m.k(4,0,10,FC('hopper','south')); sandik(m,4,0,12,5,12,'south')
@f('koyu-mese',t='temsili',y='SciSyf')
def _(m):
    G='light_blue_stained_glass'; m.d(0,0,0,16,0,16,G); m.cev(0,1,0,16,2,16,G); m.d(1,1,1,15,1,15,'water[level=1]'); r=random.Random(2)
    m.d(8,2,8,9,2,9,'dirt'); m.d(8,1,8,9,1,9,'stone'); m.d(8,3,8,9,9,9,'dark_oak_log[axis=y]')
    for y,q0 in ((8,4.3),(9,5.2),(10,4.2),(11,2.3)):
        for x in range(2,16):
            for z in range(2,16):
                q=math.hypot(x-8.5,z-8.5)
                if q<q0 and (q<q0-.8 or r.random()<.75) and (x,y,z) not in m.c: m.k(x,y,z,'dark_oak_leaves')
    m.d(4,3,8,5,3,9,'obsidian'); m.d(3,4,7,5,5,10,'obsidian'); m.d(5,5,8,5,5,9,None); m.k(5,5,8,'tnt'); m.d(4,2,8,6,2,9,'light_blue_concrete'); m.k(7,2,8,FC('observer','east')); m.k(7,2,9,FC('dispenser','east')); m.k(3,3,8,'target'); m.d(2,2,5,2,2,11,'lime_concrete'); toz(m,*[(2,3,z) for z in range(5,12)]); m.k(3,2,8,FC('repeater','west'))
    m.cev(1,3,6,3,16,8,'pink_stained_glass') if 0 else m.cev(0,3,3,2,16,5,'pink_stained_glass'); m.d(1,3,4,1,15,4,'water[level=8]'); m.k(1,16,4,'water'); m.k(1,17,4,FC('dropper','down')); m.k(1,18,4,FC('hopper','down')); m.k(1,19,4,FC('chest','south',type='single')); m.k(2,17,4,'lime_concrete')
    m.k(8,0,15,FC('hopper','south')); m.k(8,0,16,FC('hopper','south'))
    for i,x in enumerate((5,8,11)): sandik(m,x,0,17,x+1,17,'south')
def kur(ad):
    m=M(); fn,k=F[ad]; fn(m); return m.c,m.E,k

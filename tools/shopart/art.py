# ---------- coin with a tomato ----------
g=G(22,22)
g.ell(11,11,11,11,'#c2563f'); g.ell(11,11,10,10,'#ffd65a')
for y in range(22):
    for x in range(22):
        d=math.hypot(x+.5-11,y+.5-11)
        if 8.6<d<=10:
            if (x+.5-11)+(y+.5-11)<-3: g.set(x,y,'#fff2a8')
            elif (x+.5-11)+(y+.5-11)>3: g.set(x,y,'#f2a446')
        if 7<d<=7.9: g.set(x,y,'#eea04a')
g.ell(11,12,3.8,3.4,'#e8483c')
for y in range(22):
    for x in range(22):
        if g.get(x,y)==H('#e8483c') and (x+.5-11)+(y+.5-12)>2.2: g.set(x,y,'#c4352e')
g.set(10,11,'#ffb0a0'); g.set(9,12,'#ff8c7c')
for x,y in [(10,8),(11,8),(12,8),(11,7),(9,9),(13,9),(11,9)]: g.set(x,y,'#5fae4a')
g.set(11,6,'#3f8a35')
for x,y in [(16,4),(16,5),(16,6),(15,5),(17,5)]: g.set(x,y,'#fffbe6')
OUT['coin']=g.out()

# ---------- cart (no frame) ----------
g=G(19,17)
for y in range(3,11):
    t=(y-3)/7; x0=round(3+t*2); x1=round(17-t*2)
    for x in range(x0,x1+1): g.set(x,y,'#f6a5b8')
for x in range(4,17): g.set(x,6,'#e07d97')
for x in range(5,16): g.set(x,8,'#e07d97')
g.shade(.4,.18); g.outline('#6b3a3e')
for x,y in [(0,0),(1,0),(2,0),(2,1),(2,2)]: g.set(x,y,'#6b3a3e')
for x in range(5,17): g.set(x,13,'#6b3a3e')
g.set(5,12,'#6b3a3e'); g.set(16,12,'#6b3a3e')
for cx in (6,15):
    g.ell(cx+.5,15,1.6,1.6,'#4a3036'); g.set(cx,15,'#c9b0b6')
OUT['cart']=g.out()

# ---------- paper bag (no pear) ----------
g=G(17,20)
g.rect(1,6,11,14,'#d6ad7c'); g.rect(12,6,4,14,'#b98a58')
for y in range(6,20): g.set(12,y,'#a9784a')
g.rect(2,5,10,1,'#8a5a35'); g.rect(12,5,4,1,'#9a6a40')
g.rect(1,6,15,1,'#e6c597')
g.shade(.3,.15)
g.outline('#6e4a2e')
for x,y in [(4,4),(4,3),(4,2),(5,1),(6,1),(7,1),(8,2),(8,3),(8,4)]: g.set(x,y,'#9a6a40')
for x,y in [(7,4),(7,3),(8,1),(9,0),(10,0),(11,1),(11,2),(11,3),(11,4)]: g.set(x,y,'#b98a58')
for y in range(10,19): g.set(6,y,'#c99d6a') if y%3==0 else None
OUT['bag']=g.out()

# ---------- seller ----------
def seller(eyes='open', mouth='smile'):
    g=G(32,44)
    SK='#ffdcbf'; HR='#7a4a32'
    # body
    g.rect(8,27,16,17,'#fff1d6')                 # shirt
    g.ell(16,30,9,5,'#fff1d6')
    g.rect(5,29,4,9,'#fff1d6'); g.rect(23,29,4,9,'#fff1d6')   # sleeves
    g.rect(5,38,4,3,SK); g.rect(23,38,4,3,SK)                 # hands
    g.rect(10,30,12,14,'#8fae5a')                # apron
    g.rect(12,28,8,3,'#8fae5a')
    g.rect(13,35,6,4,'#7a9646')                  # pocket
    g.set(11,27,'#7a9646'); g.set(10,26,'#7a9646'); g.set(20,27,'#7a9646'); g.set(21,26,'#7a9646')
    g.rect(14,25,4,3,SK)                          # neck
    # head
    g.ell(16,15,12,11,HR)
    g.ell(16,17,9.5,8.6,SK)
    g.ell(16,10,10.5,4.6,HR)                      # bangs
    for x in (9,12,15,19,22): g.set(x,14,HR); g.set(x,13,HR)
    g.rect(5,14,3,8,HR); g.rect(24,14,3,8,HR)
    # headscarf
    for y in range(2,9):
        for x in range(32):
            if ((x+.5-16)/11.5)**2+((y+.5-9)/7)**2<=1: g.set(x,y,'#e8665a')
    for x in range(5,28): g.set(x,9,'#c94f46') if g.get(x,9)==H(HR) else None
    for x,y in [(27,8),(28,9),(29,9),(28,10),(29,11),(27,10)]: g.set(x,y,'#e8665a')
    for x,y in [(9,4),(14,3),(19,4),(23,5),(12,6),(21,7),(17,6)]: g.set(x,y,'#fff1d6')   # polka dots
    g.shade(.3,.18)
    g.outline('#2b1d1a')
    # face
    if eyes=='open':
        for ex in (11,20):
            g.rect(ex,17,2,3,'#2b1d1a'); g.set(ex,17,'#ffffff')
    else:
        for ex in (10,19): g.rect(ex,19,4,1,'#2b1d1a')
    for x in (8,9,22,23): g.set(x,21,'#f59a9a')
    if mouth=='smile':
        g.set(15,22,'#a8483c'); g.set(16,22,'#a8483c'); g.set(14,21,'#a8483c'); g.set(17,21,'#a8483c')
    else:
        g.rect(15,21,2,2,'#a8483c'); g.set(15,22,'#e57a72')
    return g
OUT['seller']=seller().out(); OUT['sellerBlink']=seller('closed').out(); OUT['sellerTalk']=seller(mouth='open').out()

# ---------- the stall: a wooden market counter (beam with leaves + lights, a FRESH sign, crates of produce) ----------
OLW='#4a2a22'; WL='#d39a68'; WM='#b07650'; WD='#8a5638'; CR='#f3e3c8'
def outlined(g2,col=OLW):
    g2.outline(col); return g2
def fruit(g,cx,cy,r,base,hi,lo,ol):
    for y in range(int(cy-r-1),int(cy+r+2)):
        for x in range(int(cx-r-1),int(cx+r+2)):
            d=math.hypot(x+.5-cx,y+.5-cy)
            if d<=r+.6: g.set(x,y,ol)
    for y in range(int(cy-r-1),int(cy+r+2)):
        for x in range(int(cx-r-1),int(cx+r+2)):
            d=math.hypot(x+.5-cx,y+.5-cy)
            if d<=r-.4:
                c=base
                if (x+.5-cx)+(y+.5-cy)>r*.55: c=lo
                g.set(x,y,c)
    g.set(int(cx-r*.45),int(cy-r*.45),hi)
def crate(g,x,y,w,h,front=True):
    g.rect(x,y,w,h,OLW); g.rect(x+1,y+1,w-2,h-2,WM)
    for yy in range(y+1,y+h-1,3): 
        for xx in range(x+1,x+w-1): g.set(xx,yy,WL)
    for yy in range(y+3,y+h-1,3):
        for xx in range(x+1,x+w-1): g.set(xx,yy,WD)
    g.rect(x+1,y+1,1,h-2,WD); g.rect(x+w-2,y+1,1,h-2,WD)
FONT={'F':['111','100','110','100','100'],'R':['110','101','110','101','101'],'E':['111','100','110','100','111'],'S':['011','100','010','001','110'],'H':['101','101','111','101','101']}
W=112
# top beam with garland and little lights
g=G(W,22)
g.rect(0,2,W,6,OLW); g.rect(0,3,W,4,WM)
for x in range(W): g.set(x,3,WL); g.set(x,6,WD)
for x in range(0,W,14): g.set(x,4,WD); g.set(x,5,WD)
for x in range(W):   # leaves hanging in a soft wave
    yb=8+round(2*math.sin(x/7.0))
    for y in range(7,yb+1): g.set(x,y,'#6f8f4a' if (x+y)%3 else '#8fae5a')
    if x%3==0: g.set(x,yb+1,'#55703a')
for x in range(5,W,11):
    yb=8+round(2*math.sin(x/7.0)); g.set(x,yb+2,'#3d2a20'); g.set(x,yb+3,'#ffe08a'); g.set(x,yb+4,'#ffc85a'); g.set(x-1,yb+3,'#fff4c8')
# FRESH sign hanging off the beam
sx,sy=40,11
for y in (8,9,10): g.set(sx+4,y,'#3d2a20'); g.set(sx+28,y,'#3d2a20')
g.rect(sx,sy,33,10,OLW); g.rect(sx+1,sy+1,31,8,'#c9605a'); g.rect(sx+1,sy+1,31,1,'#e07f72'); g.rect(sx+1,sy+8,31,1,'#a84a48')
for i,ch in enumerate('FRESH'):
    for yy,row in enumerate(FONT[ch]):
        for xx,c in enumerate(row):
            if c=='1': g.set(sx+5+i*5+xx,sy+3+yy-1,CR)
OUT['awning']=g.out()
g=G(6,60); g.rect(1,0,4,60,WM); g.rect(1,0,1,60,WL); g.rect(4,0,1,60,WD); g.outline(OLW); OUT['post']=g.out()

# the counter: produce on top, crates in the front
Hh=40; g=G(W,Hh)
g.rect(0,15,W,4,OLW); g.rect(1,16,W-2,2,WL); g.rect(1,17,W-2,1,WM)        # top plank
g.rect(2,19,W-4,21,OLW); g.rect(3,19,W-6,21,WD)                          # body
# three crates in the front with potatoes, carrots, cabbages
for i,kind in enumerate(['potato','carrot','cabbage','potato2']):
    x=4+i*27; crate(g,x,24,25,15)
    g.rect(x+2,20,21,5,'#2f1f1a')
    if kind.startswith('potato'):
        for j,(cx,cy) in enumerate([(x+5,23),(x+10,22.5),(x+15,23),(x+20,22.5),(x+7.5,21),(x+13,20.5),(x+18,21)]):
            fruit(g,cx,cy,2.3,'#c99a5f','#e6c08a','#9a6e3e','#5a3a24')
            g.set(int(cx),int(cy),'#8a5e34')
    elif kind=='carrot':
        for j,x0 in enumerate(range(x+3,x+23,4)):
            for t in range(6):
                w=1 if t<4 else 0
                for xx in range(x0-w,x0+w+1): g.set(xx,24-t,'#f0873a' if xx!=x0+w else '#c9652a')
            g.set(x0,17,'#5fae4a'); g.set(x0-1,16,'#5fae4a'); g.set(x0+1,16,'#7fc46a'); g.set(x0,18,'#4f9a3c')
    else:
        for cx in (x+6,x+12.5,x+19):
            fruit(g,cx,21.5,3.4,'#8fd06a','#c6eea0','#5fa04a','#2f5a2a'); g.set(int(cx),21,'#5fa04a'); g.set(int(cx),22,'#5fa04a')
# on top: grapes, oranges, apples in small crates, two bottles and a price board
def topcrate(x,w): crate(g,x,9,w,7)
topcrate(3,22)
for cx,cy in [(7,7),(10,6),(13,7),(16,6),(19,7),(8.5,4.5),(11.5,4),(14.5,4.5),(17.5,4),(10,2.5),(13,2),(16,2.5)]:
    fruit(g,cx,cy,1.3,'#7a4ab0','#b08ae0','#55308a','#2e1a4a')
g.set(13,0,'#5fae4a'); g.set(14,0,'#4f9a3c')
topcrate(27,24)
for cx,cy in [(31,6.5),(36,6),(41,6),(46,6.5),(33.5,3),(38.5,2.6),(43.5,3)]:
    fruit(g,cx,cy,2.4,'#ffa63a','#ffd28a','#e0802a','#8a4a1a'); g.set(int(cx),int(cy-2),'#5fae4a')
# bottles
for bx,col,lab in [(92,'#d9a05a','#f3e3c8')]:
    g.rect(bx,1,3,3,OLW); g.rect(bx+1,0,1,4,'#3d2a20')
    g.rect(bx-1,4,5,12,OLW); g.rect(bx,5,3,10,col); g.rect(bx,9,3,3,lab); g.set(bx,6,'#ffffff')
topcrate(64,26)
for cx,cy in [(68,6.5),(73,6),(78,6),(83,6.5),(70.5,3),(75.5,2.6),(80.5,3)]:
    fruit(g,cx,cy,2.4,'#e8483c','#ff9a8a','#b8302a','#6a1a1a'); g.set(int(cx),int(cy-2.6),'#7a4a30'); g.set(int(cx)+1,int(cy-3),'#5fae4a')
# little chalk price board
g.rect(97,4,14,12,OLW); g.rect(98,5,12,10,'#3a4a40'); g.rect(98,5,12,1,'#55665a')
for y in (8,11):
    for x in range(100,108,2): g.set(x,y,'#e8e8dc')
OUT['counter']=g.out()

# ---------- the cat: see catframes.py ----------
exec(open(os.path.join(os.path.dirname(os.path.abspath('art.py')), 'catframes.py')).read())

# ---------- pixel heart for the cat ----------
g=G(11,10)
for y,r in enumerate(['.rr...rr.','rrrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....']):
    for x,ch in enumerate(r):
        if ch=='r': g.set(x+1,y+1,'#ff6f8f')
g.shade(.45,.2); g.outline('#8a2a40'); OUT['heart']=g.out()

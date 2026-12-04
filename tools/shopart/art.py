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

# ---------- stall: awning + posts ----------
W=112
g=G(W,22)
for x in range(W):
    col='#e8665a' if (x//8)%2==0 else '#fff3e0'
    for y in range(0,14): g.set(x,y,col)
    k=x%8; dip=round(math.sqrt(max(0,16-(k-3.5)**2)))
    for y in range(14,14+dip): g.set(x,y,col)
g.shade(.25,.15); g.outline('#5a3424')
for x in range(W): g.set(x,0,'#5a3424')
OUT['awning']=g.out()
g=G(6,60); g.rect(1,0,4,60,'#b07a4e'); g.shade(.3,.2); g.outline('#5a3424'); OUT['post']=g.out()

# ---------- counter with baskets ----------
W=112; Hh=40
g=G(W,Hh)
g.rect(0,15,W,4,'#d39a63')             # top plank
g.rect(2,19,W-4,21,'#b37848')           # front
for x in range(2,W-2,9): 
    for y in range(19,40): g.set(x,y,'#9a6338')
for x in range(W): g.set(x,18,'#a86e3f')
c=G(W,Hh); c.p=[r[:] for r in g.p]
c.shade(.3,.15); c.outline('#5a3424')
g=c
def basket(ox,kind):
    b=G(20,16)
    # produce mound
    if kind=='tomato':
        for cx,cy in [(5,6),(10,5),(15,6),(7.5,3),(12.5,3)]:
            b.ell(cx,cy,2.8,2.6,'#e8483c'); b.set(int(cx),int(cy-2.5),'#4f9a3c')
    elif kind=='orange':
        for cx,cy in [(5,6),(10,5),(15,6),(7.5,3),(12.5,3)]: b.ell(cx,cy,2.8,2.7,'#ffa63a')
    elif kind=='apple':
        for cx,cy in [(5,6),(10,5),(15,6),(7.5,3),(12.5,3)]:
            b.ell(cx,cy,2.8,2.6,'#9fd46a'); b.set(int(cx),int(cy-2.5),'#7a4a30')
    elif kind=='carrot':
        for x0 in (4,8,12,16):
            for y in range(2,9):
                w=max(0,(y-2)//3)
                for x in range(x0-w,x0+w+1): b.set(x,10-y+1,'#ff8a3a')
            b.set(x0,1,'#5fae4a'); b.set(x0-1,0,'#5fae4a'); b.set(x0+1,0,'#5fae4a')
    elif kind=='cabbage':
        b.ell(10,5,7.5,5,'#8fd06a'); b.ell(10,5,4.5,3,'#b6e38f')
        for y in range(1,9): b.set(10,y,'#6fb04f')
    elif kind=='banana':
        for i,(cx) in enumerate((6,10,14)):
            for t in range(9):
                x=cx-4+t; y=7-round(3*math.sin(t/8*math.pi))
                b.set(x,y,'#ffe15a'); b.set(x,y+1,'#f2c43a')
            b.set(cx+4,4,'#6b4a2e')
    b.shade(.35,.18)
    # basket body
    for y in range(9,16):
        t=(y-9)/6; x0=round(1+t*2); x1=round(18-t*2)
        for x in range(x0,x1+1): b.set(x,y,'#c58f55' if (x+y)%3 else '#a7723e')
    for x in range(0,20): b.set(x,9,'#d9a76a')
    b.outline(None,.55)
    for y in range(16):
        for x in range(20):
            if b.get(x,y): g.set(ox+x,y,b.get(x,y))
for i,k in enumerate(['tomato','carrot','apple','cabbage','orange','banana']):
    basket(i*18+2,k)
OUT['counter']=g.out()

# ---------- the cat: see catframes.py ----------
exec(open(os.path.join(os.path.dirname(os.path.abspath('art.py')), 'catframes.py')).read())

# ---------- pixel heart for the cat ----------
g=G(11,10)
for y,r in enumerate(['.rr...rr.','rrrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....']):
    for x,ch in enumerate(r):
        if ch=='r': g.set(x+1,y+1,'#ff6f8f')
g.shade(.45,.2); g.outline('#8a2a40'); OUT['heart']=g.out()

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

# ---------- cat (black, yellow eyes) — sleeps, walks, chases food, eats, and now and then jumps ----------
OR='#3d3947'; PK='#f29bb0'; OL='#16121a'; EY='#ffd84a'; LT='#cfc6d6'
def ears(g,hx,hy):
    for x,y in [(hx-4,hy-4),(hx-4,hy-5),(hx-3,hy-4),(hx-3,hy-3),(hx-4,hy-6),(hx+3,hy-4),(hx+3,hy-5),(hx+2,hy-4),(hx+2,hy-3),(hx+3,hy-6)]: g.set(x,y,OR)
def cat(pose, face='open', legs=0):
    g=G(32,22)
    if pose=='sleep':
        g.ell(15,15,12,6+legs*.4,OR); g.ell(24,14,5.5,4.6,OR); ears(g,24,13)
        for x in range(4,20): g.set(x,20,OR); g.set(x,19,OR)
        g.set(4,18,OR); g.set(3,19,OR)
        g.shade(.22,.18); g.outline(OL)
        g.set(20,8,PK); g.set(27,8,PK)
        g.rect(21,14,2,1,LT); g.rect(25,14,2,1,LT); g.set(24,16,PK)
        return g
    if pose=='crouch':
        g.ell(13,15,9,4,OR); g.ell(24,13,5.5,4.8,OR); ears(g,24,12)
        for x,y in [(4,13),(3,12),(2,11),(2,10),(3,9),(4,13)]: g.set(x,y,OR)
        for lx in (6,9,17,20): g.rect(lx,18,2,2,OR)
        hx,hy=24,13
    elif pose=='leap':
        g.ell(14,10,10,3.8,OR); g.ell(25,7,5.5,4.8,OR); ears(g,25,6)
        for x,y in [(4,10),(3,9),(2,8),(1,7),(0,6),(0,5)]: g.set(x,y,OR)                 # tail out behind
        for x,y in [(26,11),(27,12),(28,12),(29,13),(25,12),(26,12)]: g.set(x,y,OR)        # front paws reaching
        for x,y in [(6,12),(5,13),(4,14),(3,14),(8,13),(7,14),(6,15)]: g.set(x,y,OR)       # back legs pushing
        hx,hy=25,7
    else:
        g.ell(13,12,9,5,OR); g.ell(24,9,5.5,5,OR); ears(g,24,8)
        for x,y in [(4,10),(3,9),(2,8),(2,7),(2,6),(3,5),(4,5),(3,10),(5,11)]: g.set(x,y,OR)
        off=[(0,0),(1,-1)][legs]
        for lx,d in [(7,off[0]),(10,off[1]),(16,off[1]),(19,off[0])]: g.rect(lx+d,15,2,4,OR)
        hx,hy=24,9
    g.shade(.22,.18); g.outline(OL)
    g.set(hx-4,hy-5,PK); g.set(hx+3,hy-5,PK)
    ex,ey=hx,hy-1
    if face=='open':
        g.rect(ex,ey,2,2,EY); g.set(ex+1,ey+1,OL); g.set(hx+4,hy+1,PK)
    elif face=='happy':
        g.set(ex-1,ey+1,EY); g.set(ex,ey,EY); g.set(ex+1,ey+1,EY); g.set(hx+4,hy+1,PK)
        g.set(hx-3,hy+2,'#ff8fa5'); g.set(hx-2,hy+2,'#ff8fa5')
        g.set(hx+2,hy+3,LT); g.set(hx+3,hy+4,LT); g.set(hx+4,hy+3,LT)
    elif face=='chewO':
        g.set(ex-1,ey+1,EY); g.set(ex,ey,EY); g.set(ex+1,ey+1,EY)
        g.rect(hx+2,hy+3,3,2,'#8a2a30'); g.set(hx+3,hy+3,'#e05a66'); g.set(hx+4,hy+1,PK)
    elif face=='chewC':
        g.set(ex-1,ey+1,EY); g.set(ex,ey,EY); g.set(ex+1,ey+1,EY)
        g.set(hx+2,hy+3,LT); g.set(hx+3,hy+3,LT); g.set(hx+4,hy+1,PK); g.set(hx-2,hy+2,'#ff8fa5')
    return g
OUT['catWalk1']=cat('stand',legs=0).out(); OUT['catWalk2']=cat('stand',legs=1).out()
OUT['catSleep1']=cat('sleep',legs=0).out(); OUT['catSleep2']=cat('sleep',legs=1).out()
OUT['catChew1']=cat('stand','chewO').out(); OUT['catChew2']=cat('stand','chewC').out(); OUT['catHappy']=cat('stand','happy').out()
OUT['catCrouch']=cat('crouch').out(); OUT['catLeap']=cat('leap').out()

# ---------- pixel heart for the cat ----------
g=G(11,10)
for y,r in enumerate(['.rr...rr.','rrrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....']):
    for x,ch in enumerate(r):
        if ch=='r': g.set(x+1,y+1,'#ff6f8f')
g.shade(.45,.2); g.outline('#8a2a40'); OUT['heart']=g.out()

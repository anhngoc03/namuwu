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

# ---------- the stall (stallframes.py), the dishes and the seller (foodframes.py, drawfoods.py, sheet2frames.py) ----------
exec(open(os.path.join(os.path.dirname(os.path.abspath('art.py')), 'stallframes.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath('art.py')), 'foodframes.py')).read())

# ---------- the cat: see catframes.py ----------
exec(open(os.path.join(os.path.dirname(os.path.abspath('art.py')), 'catframes.py')).read())

# ---------- pixel heart for the cat ----------
g=G(11,10)
for y,r in enumerate(['.rr...rr.','rrrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....']):
    for x,ch in enumerate(r):
        if ch=='r': g.set(x+1,y+1,'#ff6f8f')
g.shade(.45,.2); g.outline('#8a2a40'); OUT['heart']=g.out()

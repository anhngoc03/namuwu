import json, math, os
def H(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))
def mix(a,b,t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
LIGHT=(255,255,246); DARK=(70,28,32)
class G:
    def __init__(s,w,h): s.w,s.h=w,h; s.p=[[None]*w for _ in range(h)]
    def set(s,x,y,c):
        x,y=int(x),int(y)
        if 0<=x<s.w and 0<=y<s.h: s.p[y][x]=H(c) if isinstance(c,str) else c
    def get(s,x,y): return s.p[y][x] if 0<=x<s.w and 0<=y<s.h else None
    def rect(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w): s.set(x+i,y+j,c)
    def ell(s,cx,cy,rx,ry,c):
        for y in range(s.h):
            for x in range(s.w):
                if ((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1: s.set(x,y,c)
    def rows(s,x0,y0,rows,pal):
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch!='.' and ch!=' ': s.set(x0+i,y0+j,pal[ch])
    def shade(s,lt=.35,dk=.2,mask=None):
        src=[r[:] for r in s.p]
        def empty(x,y): return not(0<=x<s.w and 0<=y<s.h) or src[y][x] is None
        for y in range(s.h):
            for x in range(s.w):
                c=src[y][x]
                if c is None or (mask and not mask(x,y)): continue
                if empty(x-1,y) or empty(x,y-1): s.p[y][x]=mix(c,LIGHT,lt)
                elif empty(x+1,y) or empty(x,y+1): s.p[y][x]=mix(c,DARK,dk)
    def outline(s,col=None,t=.6,diag=False):
        src=[r[:] for r in s.p]
        for y in range(s.h):
            for x in range(s.w):
                if src[y][x] is not None: continue
                nb=[(1,0),(-1,0),(0,1),(0,-1)]+([(1,1),(-1,-1),(1,-1),(-1,1)] if diag else [])
                cs=[src[y+dy][x+dx] for dx,dy in nb if 0<=x+dx<s.w and 0<=y+dy<s.h and src[y+dy][x+dx] is not None]
                if cs: s.p[y][x]=H(col) if col else mix(cs[0],DARK,t)
    def flip(s):
        g=G(s.w,s.h); g.p=[r[::-1] for r in s.p]; return g
    def out(s):
        pal={}; chars='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&*+-:;<=>?@^_~'
        rows=[]
        for r in s.p:
            line=''
            for c in r:
                if c is None: line+='.'; continue
                k='#%02x%02x%02x'%c
                if k not in pal: pal[k]=chars[len(pal)]
                line+=pal[k]
            rows.append(line)
        return {'w':s.w,'h':s.h,'pal':{v:k for k,v in pal.items()},'rows':rows}
OUT={}
exec(open('art.py').read())
open('shopart.json','w').write(json.dumps(OUT))
print({k:(v['w'],v['h'],len(v['pal'])) for k,v in OUT.items()})

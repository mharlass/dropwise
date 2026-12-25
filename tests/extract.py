"""Rebuild audit fixtures from three original .xlsx exports. Python 3, stdlib only.
Usage: python3 tests/extract.py general.xlsx round2-diy.xlsx round2-anhydrous.xlsx
The two tabs must be Calculator then Recipe Creator. No spreadsheet macros run.
"""
import json, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

def col(n):
    return (col((n-1)//26) if n>26 else '')+chr(65+(n-1)%26)

def address(a):
    s,n=re.fullmatch(r'([A-Z]+)(\d+)',a).groups()
    x=0
    for ch in s:
        x=x*26+ord(ch)-64
    return x,int(n)

def transpose(formula,dx,dy):
    def offset(m):
        ac,letters,ar,row=m.groups()
        x,y=address(letters+row)
        return ac+col(x if ac else x+dx)+ar+str(y if ar else y+dy)
    return re.sub(r'(\$?)([A-Z]{1,3})(\$?)(\d+)',offset,formula)

def sheet(z,i):
    sh=ET.fromstring(z.read(f'xl/worksheets/sheet{i}.xml'))
    val,fx,shared={},{},{}
    for c in sh.findall('.//{*}c'):
        a=c.get('r')
        if c.get('t','n') in ('n','b') and c.findtext('{*}v') is not None:
            val[a]=float(c.findtext('{*}v'))
        f=c.find('{*}f')
        if f is None:continue
        if f.get('t')=='shared':
            k=f.get('si')
            x,y=address(a)
            if f.text: shared[k]=(x,y,f.text)
            u,v,t=shared[k]
            fx[a]=transpose(t,x-u,y-v)
        else: fx[a]=f.text
    return val,fx

def read(path):
    with zipfile.ZipFile(path) as z:
        (vc,fc),(vr,fr)=sheet(z,1),sheet(z,2)
    return dict(c=vc,r=vr),dict(c=fc,r=fr)

def relevant(tab,k):
    x,y=address(k)
    if tab=='c':
        return (x in (3,7) and 4<=y<=13 or x in (2,3,6,7) and 15<=y<=28
                or x in (10,16,19) and y<=20)
    return (10<=y<=19 and x not in (1,92) or x==94 and 22<=y<=31
            or 2<=x<=13 and 51<=y<=62 or x==2 and 65<=y<=76
            or x in (2,4) and 23<=y<=34)

def dump(name,d):
    Path(__file__).with_name(name+'.json').write_text(json.dumps(d,sort_keys=True,indent=1)+'\n')

ref=None
for name,path in zip(['general','diy','anhydrous'],sys.argv[1:],strict=True):
    vals,fx=read(path)
    f={t:{a:v.strip() for a,v in fx[t].items() if relevant(t,a)} for t in fx}
    if not ref:
        ref=f
        # Check that all ten independent dose rows truly have the same formula.
        for a,v in f['r'].items():
            x,y=address(a)
            if y==10 or y==51 or a=='CP22':
                for i in range(1,10):
                    name2=col(x)+str(y+i)
                    assert f['r'][name2].replace('$','')==transpose(v,0,i).replace('$',''),(name2,v,f['r'][name2])
        print('Uniform numeric recipe formulas in all ten worksheet rows')
    else:
        diffs={k:v for t in f for k,v in f[t].items() if v!=ref[t].get(k)}
        assert set(diffs)==(set() if name=='diy' else {'R10','BP10'}|{col(x)+str(y) for x in [18,68] for y in range(11,20)}),list(diffs)
        if name=='anhydrous':
            slim={k:v for k,v in ref['r'].items() if not (11<=address(k)[1]<=19 or 52<=address(k)[1]<=60 or k.startswith('CP') and 23<=address(k)[1]<=31)}
            dump('formulas',dict(r=slim,c=ref['c'],anhydrous={k:diffs[k] for k in ['R10','BP10']}))
    # Only numerical references, no private text or other spreadsheet content.
    dump(name,{t:{a:v for a,v in vals[t].items() if relevant(t,a) or
        (t=='r' and a in ('AC2','AC3','AC4','AC5')) or
        (t=='c' and address(a)[1]<=21 and address(a)[0]<=19)} for t in vals})

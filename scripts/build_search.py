#!/usr/bin/env python3
"""Build search-index.json (compact, public-safe) from states/*.json. Run from repo root: python3 scripts/build_search.py [sitemap.xml]"""
import json,glob,re,sys
NAMES={"AL":"Alabama","AK":"Alaska","AZ":"Arizona","AR":"Arkansas","CA":"California","CO":"Colorado","CT":"Connecticut","DE":"Delaware","DC":"District of Columbia","FL":"Florida","GA":"Georgia","HI":"Hawaii","ID":"Idaho","IL":"Illinois","IN":"Indiana","IA":"Iowa","KS":"Kansas","KY":"Kentucky","LA":"Louisiana","ME":"Maine","MD":"Maryland","MA":"Massachusetts","MI":"Michigan","MN":"Minnesota","MS":"Mississippi","MO":"Missouri","MT":"Montana","NE":"Nebraska","NV":"Nevada","NH":"New Hampshire","NJ":"New Jersey","NM":"New Mexico","NY":"New York","NC":"North Carolina","ND":"North Dakota","OH":"Ohio","OK":"Oklahoma","OR":"Oregon","PA":"Pennsylvania","RI":"Rhode Island","SC":"South Carolina","SD":"South Dakota","TN":"Tennessee","TX":"Texas","UT":"Utah","VT":"Vermont","VA":"Virginia","WA":"Washington","WV":"West Virginia","WI":"Wisconsin","WY":"Wyoming","MX":"Mexico"}
pages=json.load(open('pages.json'))['states']
sm=open(sys.argv[1]).read() if len(sys.argv)>1 else ""
live=set(re.findall(r'eandjbillboards\.com/([a-z0-9-]+)</loc>',sm))
by={}
for slug,st in pages.items(): by.setdefault(st,[]).append(slug)
# Verified live from the browser 2026-12-29; None = no state page, fall back to the national page.
OVERRIDE={"ID":"/idaho","IN":"/indiana","LA":"/louisiana","MT":"/montana","NC":"/north-carolina","OH":"/ohio","OK":"/oklahoma","OR":"/oregon","UT":"/utah","VA":"/virginia","DC":"/digital-billboard-advertising","NJ":"/digital-billboard-advertising","WY":"/digital-billboard-advertising"}
def url(st):
    if st in OVERRIDE: return OVERRIDE[st]
    if st=="MX": return "/billboards-worldwide/mexico"
    c=sorted(by.get(st,[]),key=lambda s:(not s.endswith("-digital-billboards"),s))
    for s in c:
        if s in live: return "/"+s
    return "/"+(c[0] if c else "")
out={"schema":1,"states":{},"boards":[]}
for p in sorted(glob.glob('states/*.json')):
    st=p.split('/')[-1][:-5]; d=json.load(open(p))
    out["states"][st]={"name":NAMES.get(st,st),"url":url(st)}
    for b in d["boards"]:
        pr=b.get("price") or {}
        out["boards"].append({"id":b["id"],"st":st,"city":(b.get("city") or "").title(),"area":b.get("area") or "","loc":(b.get("loc") or "").replace(" (location description, not a postal address)",""),"t":b.get("types") or [],"ph":b.get("photo") or "","p":pr.get("day"),"i":1 if b.get("intl") else 0})
json.dump(out,open('search-index.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(out["boards"]),"boards;",{k:v["url"] for k,v in list(out["states"].items())[:6]})

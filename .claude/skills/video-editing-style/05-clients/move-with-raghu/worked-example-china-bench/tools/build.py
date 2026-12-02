# timeline.json for video 5 (China dating bench): key-word times (onset-snapped, checked against the voiced bursts), scenes, lockups, face track
import json, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = dict(bro0=.22, nenethe=.70, india=1.15, undanu=1.75, bro1=2.18, chinaki1=2.74, velu=3.21, endukante=3.85, china2=4.60, ilanti=5.20, oka1=5.62, special=5.90, benches=6.39,
  chudaniki=7.25, normal=7.75, bench1=8.52, anipistundi=9.07, kaani=9.55, idhi=10.07, dating=10.34, bench2=10.79, single=11.31, unna=12.12, ee=12.57, bench3=12.99, okaside=13.20, kurchunte1=13.56,
  vallaki=14.34, kooda=15.03, partner=15.28, kavalanipiste=15.66, vallu=16.56, opposite=17.09, sidelo=17.40, kurchuntaru=17.80, appudu=18.66, iddaru=19.31, mellaga=19.55, degaraga=19.99,
  ika=20.73, tarvatha=21.00, em=21.29, jarugutundo=21.50, mee=22.27, imagination=22.47, vadilestunna=23.35, concept=23.99, main=24.68, purpose=25.17, enti=25.55,
  people=26.19, phones=26.61, pakkana=26.91, petti=27.37, real=27.78, life=28.30, new=28.60, friends=28.80, meet=29.38, matladukovadam=30.03,
  imagine=30.72, neeku=31.60, nachina=31.99, person=32.61, neepakkane=33.10, kurchunte2=33.56, aa=33.97, feeling=34.11, ela=34.69,
  bro2=35.31, nenethe2=35.57, chinaki2=35.86, velipothe=36.20, naatho=36.60, vastanante=37.01, cheppu=37.38, kaakapothe=37.88, follow=38.68, chesko=39.21)
DUR = 39.767
SC = [('hook', 0, 3.62), ('f1', 3.62, 5.15), ('park', 5.15, 9.45), ('f2', 9.45, 11.25), ('sit1', 11.25, 14.25), ('f3', 14.25, 16.45), ('sit2', 16.45, 18.45),
      ('clip', 18.45, 22.05), ('f4', 22.05, 26.12), ('phone', 26.12, 30.60), ('f5', 30.60, 36.52), ('globe2', 36.52, 38.60), ('f6', 38.60, DUR)]
SPK = {s for s, _, _ in SC if s[0] == 'f' and s[1:].isdigit()}
# lines of (key, text, role); roles B big bold, b bold, l light, s script, i italic; '*' = yellow (China, dating bench, phones, follow only)
LK = [
 [[('bro0', 'Bro', 's'), ('nenethe', 'nenu ithe', 'l')], [('india', 'India lo', 'B')]],
 [[('undanu', 'assalu undanu', 'i'), ('bro1', 'bro', 'l')]],
 [[('chinaki1', 'China ki', 'B*')], [('velu', 'velipotunna', 'i')]],
 [[('endukante', 'endukante', 'i')], [('china2', 'China lo', 'B')]],
 [[('ilanti', 'ilanti oka', 'l'), ('special', 'special', 'b')], [('benches', 'benches', 'B')]],
 [[('chudaniki', 'chudaniki', 'i')], [('normal', 'normal', 'l'), ('bench1', 'bench laaga', 'B')]],
 [[('anipistundi', 'anipistundi', 'i')]],
 [[('kaani', 'Kaani', 's'), ('idhi', 'idhi', 'l')], [('dating', 'dating bench', 'B*')]],
 [[('single', 'single ga', 'b'), ('unna', 'unna vallu', 'i')]],
 [[('ee', 'ee', 'l'), ('bench3', 'bench lo', 'B')], [('okaside', 'oka side', 'i'), ('kurchunte1', 'kurchunte', 'l')]],
 [[('vallaki', 'vallaki', 'i'), ('kooda', 'kooda', 'l')], [('partner', 'partner', 'B'), ('kavalanipiste', 'kavali anipiste', 'i')]],
 [[('vallu', 'vallu', 'l'), ('opposite', 'opposite', 'B')], [('sidelo', 'side lo', 'i'), ('kurchuntaru', 'kurchuntaru', 'b')]],
 [[('appudu', 'Appudu', 's'), ('iddaru', 'iddaru', 'l')], [('mellaga', 'mellaga', 'i'), ('degaraga', 'degaraga', 'B')]],
 [[('ika', 'Ika', 'i'), ('tarvatha', 'tarvatha', 'l')], [('em', 'em', 'l'), ('jarugutundo', 'jarugutundo', 'B')]],
 [[('mee', 'mee', 'l'), ('imagination', 'imagination', 'B')], [('vadilestunna', 'ki vadilestunna', 'i')]],
 [[('concept', 'Ee concept', 'i')], [('main', 'main', 'l'), ('purpose', 'purpose', 'B'), ('enti', 'enti?', 'i')]],
 [[('people', 'People', 'b')], [('phones', 'phones', 'B*'), ('pakkana', 'pakkana petti', 'i')]],
 [[('real', 'real life lo', 'i')], [('new', 'new', 'l'), ('friends', 'friends', 'B')]],
 [[('meet', 'meet ayyi', 'l')], [('matladukovadam', 'matladukovadam', 'B')]],
 [[('imagine', 'Imagine', 's')], [('neeku', 'neeku', 'l'), ('nachina', 'nachina', 'i'), ('person', 'person', 'B')]],
 [[('neepakkane', 'nee pakkane', 'i')], [('kurchunte2', 'kurchunte', 'B')]],
 [[('aa', 'aa', 'l'), ('feeling', 'feeling', 'B')], [('ela', 'ela untundi', 'i')]],
 [[('bro2', 'Bro', 's'), ('nenethe2', 'nenu', 'l')], [('chinaki2', 'China ki', 'B'), ('velipothe', 'velipothe', 'i')]],
 [[('naatho', 'naatho', 'l'), ('vastanante', 'vastanante', 'i')], [('cheppu', 'cheppu', 'B')]],
 [[('kaakapothe', 'Kaakapothe', 'i')]],
]
scene_of = lambda t: next(s for s in SC if s[1] <= t < s[2])
lks = []
for lines in LK:
    words = [w for ln in lines for w in ln]; t0 = K[words[0][0]] - .03; s = scene_of(t0 + .05); t0 = max(t0, s[1])
    d = dict(t0=round(t0, 3), lines=[[[K[a], b, c] for a, b, c in ln] for ln in lines], last=max(K[w[0]] for w in words))
    if s[0] not in SPK: d['y'] = 1515
    lks.append(d)
for i, l in enumerate(lks):
    sc_end = scene_of(l['t0'] + .05)[2]; nxt = lks[i + 1]['t0'] if i + 1 < len(lks) else DUR
    l['t1'] = round(min(nxt, sc_end, l['last'] + 1.5), 3)
    if l['t1'] - l['last'] < .18: print('SHORT', l['lines'][-1][-1], l['t1'])
    del l['last']
face = json.load(open(f'{P}/face_track.json'))
tl = dict(fps=60, dur=DUR, n=round(DUR * 60), src_frames=len(face['cx']), K=K, scenes=[dict(id=a, t0=b, t1=c) for a, b, c in SC], lockups=lks, speaker=sorted(SPK),
          face=dict(cx=face['cx'], cy=face['cy'], fw=face['fw']))
json.dump(tl, open(f'{P}/hc/timeline.json', 'w'))
print('lockups', len(lks), 'frames', tl['n'], 'face s', round(sum(c - b for a, b, c in SC if a in SPK), 2))

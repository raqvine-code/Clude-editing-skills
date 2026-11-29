# timeline.json for the "How rare you are" compositor: word times (checked against the waveform), scenes, phrase lockups, face track
import json, os
S = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = dict(bro=.24, eeroju=.36, nuvvu1=1.14, ee1=1.40, bhoomi=1.56, meeda=1.98, brathiki=2.14, unnav=2.48, ante1=2.70, nuvvu1b=2.90, entha=3.12, rare=3.56,
  person=3.82, anedi1=4.15, neeku=4.46, telusa=4.62,
  earth=5.36, form=6.04, avvadame=6.48, oka=6.76, miracle=6.96,
  sunki=7.90, perfect=8.20, distance=8.80, lo1=9.30, undadam=9.40, valla=9.74, ikkada1=10.0, life1=10.46, anedi2=10.98, survive=11.28, avuthundi=11.76,
  inka=12.53, nuvvu2a=12.74, puttadaniki=13.26, nee1=14.06, parents1=14.32, meet1=14.82, avvali1=15.12,
  valla2=15.69, parents2=15.98, meet2=16.40, avvali2=16.66, ila=16.96, thousands=17.20, people=17.90, correct=18.42, time=18.80, lo2=19.04, meetaithene=19.14,
  nuvvu2=19.62, eeroju2=19.88, ikkada2=20.24, puttavu=20.38, ra=20.78,
  and_=21.40, thats=21.60, not_=21.84, all=22.10, nuvvu3=22.70,
  millions=23.05, sperm=23.74, cells=24.18, tho=24.58, competition=24.74, chesi=25.64, aa=26.46, race=26.62, lo=26.92, win=27.04,
  because=27.80, brother=28.08, ee=28.56, life2=28.72, anedi3=29.05, evvariki=29.44,
  antha=30.04, easy=30.36, dorakadu=30.72,
  hard=31.53, work=31.78, chey1=31.96, bro2=32.10, nee2=32.75, vallani=32.95, manchiga=33.28, care=33.66, theesko=34.04,
  life3=34.78, ni=35.00, enjoy=35.12, chey2=35.54, bro3=35.74,
  finally_=36.62, nenu=36.85, cheppa=37.05, enti=37.59, ante2=37.89, follow=38.80, chesukondi=39.08, next=39.45, videolo=39.77, matladukundam=39.97)
K['lo1d'] = 9.10; K['thod'] = 24.42; K['lo2d'] = 18.92; K['not'] = K['not_']; K['finally'] = K.pop('finally_')
HB_START = 28.88                       # mk_497 placed here: lub at 29.105, lub at 29.93, the dub after it falls on the cut to his face
K['hb0'] = round(HB_START + .225, 3)
DUR = 40.95
SC = [('hook', 0, 5.20), ('space', 5.20, 12.40), ('inka', 12.40, 14.05), ('tree', 14.05, 21.15), ('notall', 21.15, 22.90), ('bio', 22.90, 30.0),
      ('easy', 30.0, 34.60), ('enjoy', 34.60, 36.50), ('follow', 36.50, DUR)]
k = lambda n: K[n]
# (lines of [word key, text, role]); role B/b/l/s/i, '*' = yellow.  y = centre line in the science scenes
LK = [
 [[('bro', 'Bro,', 's')], [('eeroju', 'ee roju', 'l')]],
 [[('nuvvu1', 'nuvvu', 'l'), ('ee1', 'ee', 'l'), ('bhoomi', 'bhoomi', 'B')], [('meeda', 'meeda', 'l'), ('brathiki', 'brathiki unnav', 'i')]],
 [[('ante1', 'ante,', 'l'), ('nuvvu1b', 'nuvvu', 'l'), ('entha', 'entha', 'l')], [('rare', 'rare', 's*'), ('person', 'person-vo', 'B')]],
 [[('anedi1', 'anedi', 'l')], [('neeku', 'neeku', 'i'), ('telusa', 'telusa?', 'B')]],
 ({'y': 1420}, [[('earth', 'Earth', 'B'), ('form', 'form', 'l'), ('avvadame', 'avvadame', 'l')], [('oka', 'oka', 'l'), ('miracle', 'miracle', 's*')]]),
 ({'y': 420}, [[('sunki', 'Sun ki', 'b'), ('perfect', 'perfect', 's')], [('distance', 'distance', 'B*'), ('lo1d', 'lo', 'l')]]),
 ({'y': 420}, [[('undadam', 'undadam', 'l'), ('valla', 'valla', 'l')], [('ikkada1', 'ikkada', 'i')]]),
 ({'y': 420}, [[('life1', 'life', 'B'), ('anedi2', 'anedi', 'l')], [('survive', 'survive', 'b'), ('avuthundi', 'avuthundi', 'i')]]),
 [[('inka', 'Inka', 'l'), ('nuvvu2a', 'nuvvu', 'l')], [('puttadaniki', 'puttadaniki', 'b')]],
 ({'y': 490}, [[('nee1', 'nee', 'l'), ('parents1', 'parents', 'B')], [('meet1', 'meet', 'i'), ('avvali1', 'avvali', 'i')]]),
 ({'y': 490}, [[('valla2', 'valla', 'l'), ('parents2', 'parents', 'B')], [('meet2', 'meet', 'i'), ('avvali2', 'avvali', 'i')]]),
 ({'y': 490}, [[('ila', 'ila', 'l'), ('thousands', 'thousands', 'B')], [('people', 'people', 'l'), ('correct', 'correct', 'b'), ('time', 'time', 'l'), ('lo2d', 'lo', 'l')]]),
 ({'y': 490}, [[('meetaithene', 'meet aithene', 'i')], [('nuvvu2', 'nuvvu', 'l'), ('eeroju2', 'ee roju', 'b')]]),
 ({'y': 490}, [[('ikkada2', 'ikkada', 'l')], [('puttavu', 'puttavu', 'B*'), ('ra', 'ra', 's')]]),
 [[('and_', 'And', 'l'), ('thats', "that's", 'l')], [('not_', 'not', 's'), ('all', 'all,', 'B')]],
 ({'y': 840, 't0': 22.90}, [[('nuvvu3', 'nuvvu', 'i'), ('millions', 'millions', 'B')], [('sperm', 'sperm', 'l'), ('cells', 'cells', 'l'), ('thod', 'tho', 'l')]]),
 ({'y': 840}, [[('competition', 'competition', 'b')], [('chesi', 'chesi', 'i')]]),
 ({'y': 1440}, [[('aa', 'aa', 's'), ('race', 'race', 'B*')], [('lo', 'lo', 'l'), ('win', 'win ayyavu', 'i')]]),
 ({'y': 1668}, [[('because', 'Because', 'l')], [('brother', 'brother', 's')]]),
 ({'y': 1668}, [[('ee', 'ee', 'l'), ('life2', 'life', 'B'), ('anedi3', 'anedi', 'l')], [('evvariki', 'evvariki…', 'i')]]),
 [[('antha', 'antha', 'l'), ('easy', 'easy ga', 's')], [('dorakadu', 'dorakadu', 'B*')]],
 [[('hard', 'Hard', 'B'), ('work', 'work', 'B')], [('chey1', 'chey', 'i'), ('bro2', 'bro', 'i')]],
 [[('nee2', 'Nee', 'l'), ('vallani', 'vallani', 's')], [('manchiga', 'manchiga', 'l'), ('care', 'care', 'B*'), ('theesko', 'theesko', 'i')]],
 ({'y': 1270}, [[('life3', 'Life', 'B'), ('ni', 'ni', 'l')], [('enjoy', 'enjoy', 's*'), ('chey2', 'chey bro', 'i')]]),
 [[('finally', 'Finally', 's')], [('nenu', 'nenu', 'l'), ('cheppa', 'cheppalanukunnadi', 'b')]],
 [[('enti', 'enti', 'i'), ('ante2', 'ante,', 'i')], [('follow', 'follow', 'B*'), ('chesukondi', 'chesukondi', 'l')]],
 [[('next', 'Next', 's'), ('videolo', 'video lo', 'l')], [('matladukundam', 'matladukundam.', 'B')]],
]
lks = []
for e in LK:
    o, lines = (e if isinstance(e, tuple) else ({}, e))
    words = [w for ln in lines for w in ln]
    t0 = o.get('t0', K[words[0][0]] - .03)
    s0 = next(a for (_, a, b) in SC if a <= t0 + .05 < b); t0 = max(t0, s0)
    lks.append(dict(t0=round(t0, 3), lines=[[[K[a], b, c] for a, b, c in ln] for ln in lines], **{x: o[x] for x in o if x != 't0'}, last=max(K[w[0]] for w in words)))
for i, l in enumerate(lks):
    sc_end = next(b for (_, a, b) in SC if a <= l['t0'] + .05 < b)
    nxt = lks[i + 1]['t0'] if i + 1 < len(lks) else DUR
    l['t1'] = round(min(nxt, sc_end, l['last'] + 1.5), 3)
    if l['t1'] - l['last'] < .18: print('SHORT', l['lines'][-1][-1], l['t1'])
    del l['last']
face = json.load(open(f'{S}/face_track.json'))
tl = dict(fps=60, dur=DUR, n=round(DUR * 60), src_frames=len(face['cx']), K=K, scenes=[dict(id=a, t0=b, t1=c) for a, b, c in SC], lockups=lks,
          face=dict(cx=face['cx'], cy=face['cy'], fw=face['fw']), hb_start=HB_START, beats=[round(HB_START + .225, 3), round(HB_START + 1.05, 3)])
json.dump(tl, open(f'{S}/hc/timeline.json', 'w'))
print('lockups', len(lks), 'scenes', len(SC), 'frames', tl['n'])
for l in lks: print(f"{l['t0']:6.2f}-{l['t1']:6.2f}", ' / '.join(' '.join(w[1] for w in ln) for ln in l['lines']))

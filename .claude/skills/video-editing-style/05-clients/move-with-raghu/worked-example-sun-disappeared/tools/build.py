# timeline.json for the Sun video: key-word times (checked against the waveform pauses), scenes, two-line lockups, face track
import json, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = dict(okasari=.02, imagine=.36, cheyyi=.72, mana1=1.04, sun1=1.36, suddenly=1.68, kanapadakunda=2.20, pothe=2.70, em=2.90, jarugutundi=3.05,
  next=3.86, eight=4.08, twenty=4.86, varaku1=5.42, manaku=5.62, teliyadu=5.96,
  endukante=6.56, sunlight=7.32, earthki=7.85, reach=8.20, antha=8.80, time=9.20, padutundi=9.50, kabatti=9.90,
  taruvatha=10.62, earth2=11.20, meeda=11.62, complete=12.04, darkness=12.62, vachestundi=13.26,
  inkem=14.24, chandamama=14.60, kuda1=15.10, manaki=15.30, kanipinchadu=15.55,
  sun3=16.50, gravity=16.80, lekunte=17.20, earththo=17.96, paatu=18.30, migatha=18.50,
  planets=18.94, kuda2=19.68, vati=19.90, orbits=20.10, nunchi=20.78, bayataki=21.42, velli=21.68, space=22.08, loki=22.30, potayi=22.45,
  just=23.10, oneweek=23.40, lone=23.80, earth5=24.30, temperature1=24.50, zero=25.02, celsius1=25.60, kanna=26.40, takkuvaki=26.60, padipotundi=27.10,
  food=27.82, shortage=28.05, start1=28.35, avutundi=28.55,
  oneyear=29.40, tarvata=29.85, temperature2=30.20, minus=30.72, hundred=31.28, degree=31.60, celsiuski=31.80, padipovachu=32.52,
  oceans=33.60, kuda3=34.20, freeze=34.72, avvadam1=34.95, start2=35.05,
  finally_=35.50, earthmeeda=36.30, life=36.72, survive=37.06, avvadam2=37.50, almost=37.78, impossible=38.54,
  ayina=39.54, kani=39.78, emi=40.00, tension=40.54, padaku=40.92, bro=41.14,
  mana7=41.62, sun7=41.80, inka=42.00, billion=42.33, years=42.93, varaku7=43.19, safe=43.45, gane=43.89, untundi=44.09)
K['finally'] = K.pop('finally_')
DUR = 44.933
SC = [('hook', 0, 3.45), ('f1', 3.45, 6.40), ('light', 6.40, 10.40), ('f2', 10.40, 13.80), ('moon', 13.80, 16.40), ('f3', 16.40, 18.85),
      ('orbits', 18.85, 22.85), ('f4', 22.85, 24.20), ('cold', 24.20, 29.10), ('f5', 29.10, 30.68), ('freeze', 30.68, 35.35), ('f6', 35.35, 41.50),
      ('sunback', 41.50, 44.30), ('f7', 44.30, DUR)]
SPK = {s for s, _, _ in SC if s[0] == 'f' and s[1:].isdigit()}
# lines of (key, text, role); roles B big bold, b bold, l light, s script, i italic; '*' = yellow (5 words in the whole video)
LK = [
 [[('okasari', 'Okasari', 'l'), ('imagine', 'imagine', 'B')], [('cheyyi', 'cheyyi', 'i')]],
 [[('mana1', 'mana', 'l'), ('sun1', 'Sun', 'B*')], [('suddenly', 'suddenly ga', 'i')]],
 [[('kanapadakunda', 'kanapadakunda', 'b'), ('pothe', 'pothe', 'l')], [('em', 'em', 'l'), ('jarugutundi', 'jarugutundi?', 'i')]],
 [[('next', 'Next', 's')], [('eight', '8 minutes', 'B*'), ('twenty', '20 seconds', 'b')]],
 [[('varaku1', 'varaku', 'l'), ('manaku', 'manaku', 'i')], [('teliyadu', 'teliyadu', 'B')]],
 [[('endukante', 'endukante', 'i')], [('sunlight', 'sunlight', 'B'), ('earthki', 'earth ki', 'l')]],
 [[('reach', 'reach avvadaniki', 'b')], [('antha', 'antha', 'l'), ('time', 'time', 'B')]],
 [[('padutundi', 'padutundi', 'l'), ('kabatti', 'kabatti', 'i')]],
 [[('taruvatha', 'Aa taruvatha', 'i')], [('earth2', 'earth', 'B'), ('meeda', 'meeda', 'l')]],
 [[('complete', 'complete', 's')], [('darkness', 'darkness', 'B*')]],
 [[('vachestundi', 'vachestundi', 'i')]],
 [[('inkem', 'inkem', 'l'), ('chandamama', 'chandamama', 'B')], [('kuda1', 'kuda', 'l'), ('manaki', 'manaki', 'l'), ('kanipinchadu', 'kanipinchadu', 'i')]],
 [[('sun3', 'Sun', 'B'), ('gravity', 'gravity', 's')], [('lekunte', 'lekunte', 'i')]],
 [[('earththo', 'earth tho', 'l'), ('paatu', 'paatu', 'l')], [('migatha', 'migatha', 'i')]],
 [[('planets', 'planets', 'B'), ('kuda2', 'kuda', 'l')], [('vati', 'vati', 'l'), ('orbits', 'orbits', 'b'), ('nunchi', 'nunchi', 'i')]],
 [[('bayataki', 'bayataki', 'i'), ('velli', 'velli', 'l')], [('space', 'space', 'B'), ('loki', 'loki', 'l'), ('potayi', 'potayi', 'i')]],
 [[('just', 'Just', 's'), ('oneweek', 'one week', 'B')], [('lone', 'lone', 'i')]],
 [[('earth5', 'earth', 'l'), ('temperature1', 'temperature', 'b')], [('zero', '0 degree', 'B'), ('celsius1', 'celsius', 'i')]],
 [[('kanna', 'kanna', 'l'), ('takkuvaki', 'takkuvaki', 'i')], [('padipotundi', 'padipotundi', 'b')]],
 [[('food', 'food', 'B'), ('shortage', 'shortage', 'B')], [('start1', 'start', 'i'), ('avutundi', 'avutundi', 'l')]],
 [[('oneyear', 'One year', 'B')], [('tarvata', 'tarvata', 'i')]],
 [[('temperature2', 'temperature', 'b')]],
 [[('minus', 'minus', 'l'), ('hundred', '100', 'B*'), ('degree', 'degree', 'l')], [('celsiuski', 'celsius ki', 'i'), ('padipovachu', 'padipovachu', 'l')]],
 [[('oceans', 'oceans', 'B'), ('kuda3', 'kuda', 'l')], [('freeze', 'freeze', 's'), ('avvadam1', 'avvadam', 'l'), ('start2', 'start', 'i')]],
 [[('finally', 'Finally', 's')], [('earthmeeda', 'earth meeda', 'l'), ('life', 'life', 'B')]],
 [[('survive', 'survive', 'b'), ('avvadam2', 'avvadam', 'l')], [('almost', 'almost', 'i'), ('impossible', 'impossible', 'B')]],
 [[('ayina', 'Ayina', 'i'), ('kani', 'kani', 'i')], [('emi', 'emi', 'l'), ('tension', 'tension', 'B'), ('padaku', 'padaku', 'l'), ('bro', 'bro', 's')]],
 [[('mana7', 'mana', 'l'), ('sun7', 'Sun', 'B'), ('inka', 'inka', 'l')], [('billion', '5 billion', 'B*'), ('years', 'years', 'i')]],
 [[('varaku7', 'varaku', 'l'), ('safe', 'safe', 'B')], [('gane', 'gane', 'i'), ('untundi', 'untundi', 'l')]],
]
scene_of = lambda t: next(s for s in SC if s[1] <= t < s[2])
lks = []
for lines in LK:
    words = [w for ln in lines for w in ln]; t0 = K[words[0][0]] - .03; s = scene_of(t0 + .05); t0 = max(t0, s[1])
    d = dict(t0=round(t0, 3), lines=[[[K[a], b, c] for a, b, c in ln] for ln in lines], last=max(K[w[0]] for w in words))
    if s[0] not in SPK: d['y'] = 1730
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

# re-transcribe the middle of the joined audio in chunks with word timestamps (the full pass lumped 6-36 s)
import sys, json, numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel
A, OUT = sys.argv[1], sys.argv[2]; m = WhisperModel("large-v3", device="cpu", compute_type="int8")
sr, x = wavfile.read(A); x = x.astype(np.float32) / 32768.0; out = []
for a, b in [(5.8, 16.8), (16.4, 27.8), (27.2, 36.6)]:
    segs, _ = m.transcribe(x[int(a * sr):int(b * sr)], language="te", word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    for s in segs:
        w = [[round(a + v.start, 2), round(a + v.end, 2), v.word.strip()] for v in s.words]; out.append(dict(c=[a, b], words=w))
        print(a, ' '.join(f'{p}:{q}' for p, _, q in w), flush=True)
json.dump(out, open(OUT, 'w'), ensure_ascii=False)

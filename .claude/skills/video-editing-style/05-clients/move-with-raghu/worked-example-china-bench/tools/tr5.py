# full pass + overlapping 10 s chunks, Telugu, word timestamps
import sys, json, numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel
A, OUT = sys.argv[1], sys.argv[2]; m = WhisperModel("large-v3", device="cpu", compute_type="int8")
sr, x = wavfile.read(A); x = x.astype(np.float32) / 32768.0; D = len(x) / sr; res = {"full": [], "chunks": []}
segs, _ = m.transcribe(x, language="te", word_timestamps=True, vad_filter=False)
for s in segs: res["full"].append([round(s.start, 2), round(s.end, 2), s.text.strip()]); print("F", round(s.start, 2), s.text.strip(), flush=True)
for a in np.arange(0, D, 9.5):
    b = min(D, a + 10.5); segs, _ = m.transcribe(x[int(a * sr):int(b * sr)], language="te", word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    for s in segs:
        w = [[round(a + v.start, 2), round(a + v.end, 2), v.word.strip()] for v in s.words]; res["chunks"].append(dict(c=[float(a), float(b)], words=w))
        print("C", round(a, 1), ' '.join(f'{p}:{q}' for p, _, q in w), flush=True)
json.dump(res, open(OUT, 'w'), ensure_ascii=False)

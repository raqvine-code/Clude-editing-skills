# Reads the Anu7 tables from a converter bundle as text (never executes it) and writes them as JSON.
import re, json, sys
s = open(sys.argv[1], encoding="utf-8").read()
def table(name):
    i = s.index(name + ":{") + len(name) + 2; depth, j = 1, i
    while depth:
        c = s[j]
        if c == "`": j = s.index("`", j + 1)
        elif c == '"': j = s.index('"', j + 1)
        elif c == "{": depth += 1
        elif c == "}": depth -= 1
        j += 1
    body = s[i:j - 1]; out = {}
    for m in re.finditer(r'(?:"([^"]*)"|([^,:"`]+)):(?:`([^`]*)`|"([^"]*)"|null)', body):
        k = m.group(1) if m.group(1) is not None else m.group(2)
        v = m.group(3) if m.group(3) is not None else m.group(4)
        if v is not None: v = v.replace("\\xA0", "\xa0").replace("\\\\", "\\")
        out[k.strip()] = v
    return out
json.dump({"b": table("unicode2Anu7"), "v": table("unicode2Anu7_vattu"), "g": table("unicode2Anu7_gunintam")}, open(sys.argv[2], "w"), ensure_ascii=False)

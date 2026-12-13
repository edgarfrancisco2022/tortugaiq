import sys, csv, re, statistics as st, numpy as np

sys.path.insert(0, "deps")
import mido

base = "maestro-v3.0.0/"
rows = []
for r in csv.DictReader(open(base + "maestro-v3.0.0.csv")):
    m = re.match(r"Etude Op. 10 No. ([14])\b", r["canonical_title"])
    if not m or "Chopin" not in r["canonical_composer"]:
        continue
    t = 0
    notes = []
    down = {}
    for e in mido.MidiFile(base + r["midi_filename"]):
        t += 1000 * e.time
        if e.type == "note_on" and e.velocity:
            down[e.note] = [t, e.note, e.velocity, None]
            notes.append(down[e.note])
        elif e.type in ("note_off", "note_on") and e.note in down:
            a = down.pop(e.note)
            a[3] = t - a[0]
    rows.append((int(m[1]), r, notes))

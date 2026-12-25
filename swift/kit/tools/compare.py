# python compare.py <new folder> <older folder> [more older folders]: how far each picture is from the one of the same name.
import pathlib, sys
from PIL import Image, ImageChops
new, *olds = map(pathlib.Path, sys.argv[1:])
older = {}
for folder in olds:
    for path in folder.glob("*.jpg"): older[path.name] = path
rows, missing = [], []
for path in sorted(new.glob("*.jpg")):
    was = older.get(path.name)
    if not was: missing.append(path.name); continue
    a, b = Image.open(path).convert("L"), Image.open(was).convert("L")
    if a.size != b.size: rows.append((1.0, path.name, f"size {b.size} -> {a.size}")); continue
    # The clock at the top changes by itself.
    top = 60 if a.height > a.width else 0
    box = (0, top, *a.size); d = ImageChops.difference(a.crop(box), b.crop(box)).point(lambda v: 255 if v > 40 else 0)
    count = d.histogram()[255]; rows.append((count / (d.width * d.height), path.name, f"box {d.getbbox()}"))
rows.sort(reverse=True)
print(len(rows), "compared,", len(missing), "with nothing to compare to")
for part, name, note in rows:
    if part > 0.0002: print(f"{part * 100:6.2f}%  {name}  {note}")
print("the others are the same")

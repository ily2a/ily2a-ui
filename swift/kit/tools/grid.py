# python grid.py <out> <across> <height> <pictures…>: in rows, with their names.
import pathlib, sys
from PIL import Image, ImageDraw, ImageFont
out, across, height, *names = sys.argv[1:]; across, height = int(across), int(height)
font = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 18)
pictures = [(pathlib.Path(n).stem, Image.open(n).convert("RGB")) for n in names]
pictures = [(n, p.resize((round(p.width * height / p.height), height), Image.LANCZOS)) for n, p in pictures]
wide = max(p.width for _, p in pictures) + 10; rows = -(-len(pictures) // across)
sheet = Image.new("RGB", (wide * across, (height + 28) * rows), "#555")
for i, (name, picture) in enumerate(pictures):
    x, y = i % across * wide, i // across * (height + 28)
    sheet.paste(picture, (x, y + 26)); ImageDraw.Draw(sheet).text((x + 4, y + 2), name.replace("look-page-", "").replace("look-turned-", ""), fill="white", font=font)
sheet.save(out, quality=88); print(out, sheet.size)

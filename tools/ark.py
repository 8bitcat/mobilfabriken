# Kontaktark av omritningens bilder: python tools/ark.py <ut.png> <kolumner> <bild> [bild …]  (tools/out/omritning/)
import sys; from PIL import Image, ImageDraw
ut, kol, namn = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
B = [Image.open(f'tools/out/omritning/{n}.png').convert('RGB') for n in namn]
b = 1568 // kol; h = round(b * B[0].height / B[0].width); r = -(-len(B) // kol)
A = Image.new('RGB', (b * kol, (h + 12) * r)); d = ImageDraw.Draw(A)
for i, x in enumerate(B): A.paste(x.resize((b, h), Image.LANCZOS), (i % kol * b, i // kol * (h + 12) + 12)); d.text((i % kol * b + 3, i // kol * (h + 12)), namn[i], fill='white')
A.save(ut)

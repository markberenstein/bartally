from PIL import Image, ImageDraw
import subprocess

def glass(s=1.0, cx=512, cy=512, bg=True, rx=0, size=1024):
    H = 740 * s; tw = 450 * s; bw = 330 * s
    top = cy - H / 2; bot = cy + H / 2
    def xl(y): return cx - (tw / 2 - (tw - bw) / 2 * (y - top) / H)
    def xr(y): return cx + (tw / 2 - (tw - bw) / 2 * (y - top) / H)
    sw = 18 * s; r = 30 * s
    g = (f"M{xl(top):.1f},{top:.1f} L{xl(bot - r):.1f},{bot - r:.1f} Q{xl(bot):.1f},{bot:.1f} {xl(bot) + r:.1f},{bot:.1f} "
         f"L{xr(bot) - r:.1f},{bot:.1f} Q{xr(bot):.1f},{bot:.1f} {xr(bot - r):.1f},{bot - r:.1f} L{xr(top):.1f},{top:.1f}")
    base = bot - 64 * s          # top of the thick glass base
    wt = top + (base - top) * 0.5  # water fills exactly half of the inside
    ins = sw * 0.9
    w = f"M{xl(wt) + ins:.1f},{wt:.1f} L{xl(base) + ins:.1f},{base:.1f} L{xr(base) - ins:.1f},{base:.1f} L{xr(wt) - ins:.1f},{wt:.1f} Z"
    L, R = xl(wt) + ins, xr(wt) - ins
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">',
         '<defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CC8F5"/><stop offset="1" stop-color="#1E88E5"/></linearGradient>'
         '<linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient></defs>']
    if bg: o.append(f'<rect width="{size}" height="{size}" rx="{rx}" fill="#1F3864"/>')
    o.append(f'<path d="{g} Z" fill="url(#gl)"/>')
    o.append(f'<path d="{w}" fill="url(#wg)"/>')
    o.append(f'<ellipse cx="{cx:.1f}" cy="{wt:.1f}" rx="{(R - L) / 2:.1f}" ry="{12 * s:.1f}" fill="#B9E8FC"/>')
    o.append(f'<path d="M{xl(base) + ins * .4:.1f},{base + 4 * s:.1f} L{xr(base) - ins * .4:.1f},{base + 4 * s:.1f} L{xr(bot) - r * .6:.1f},{bot - sw / 2:.1f} L{xl(bot) + r * .6:.1f},{bot - sw / 2:.1f} Z" fill="#fff" fill-opacity=".28"/>')
    o.append(f'<path d="{g}" fill="none" stroke="#fff" stroke-width="{sw:.1f}" stroke-linejoin="round" stroke-linecap="round"/>')
    o.append(f'<line x1="{xl(top):.1f}" y1="{top:.1f}" x2="{xr(top):.1f}" y2="{top:.1f}" stroke="#fff" stroke-opacity=".55" stroke-width="{sw * .7:.1f}" stroke-linecap="round"/>')
    o.append(f'<path d="M{xl(top) + 52 * s:.1f},{top + 60 * s:.1f} L{xl(wt - 30 * s) + 52 * s:.1f},{wt - 30 * s:.1f}" stroke="#fff" stroke-opacity=".5" stroke-width="{20 * s:.1f}" stroke-linecap="round"/>')
    for dx, dy, rr in [(50, 110, 9), (-45, 180, 7), (85, 220, 6), (5, 55, 6)]:
        o.append(f'<circle cx="{cx + dx * s:.1f}" cy="{wt + dy * s:.1f}" r="{rr * s:.1f}" fill="#fff" fill-opacity=".55"/>')
    o.append('</svg>')
    return "\n".join(o)

def png(svg, out, w):
    open('/tmp/_i.svg', 'w').write(svg)
    subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(w), '/tmp/_i.svg', '-o', out], check=True)

open('icon.svg', 'w').write(glass())
open('web.svg', 'w').write(glass(rx=190))
png(glass(), 'icon_raw.png', 1024)
Image.open('icon_raw.png').convert('RGB').save('icon.png')                 # iOS/Expo icon: no transparency
png(glass(s=0.68, bg=False), 'adaptive.png', 1024)                          # Android foreground, inside safe zone
Image.open('icon.png').resize((512, 512), Image.LANCZOS).save('play_icon_512.png')
# splash: glass on navy, Expo scales with resizeMode contain
sp = Image.new('RGB', (1284, 2778), (31, 56, 100))
png(glass(s=0.9, bg=False), 'sp_g.png', 1024)
g = Image.open('sp_g.png').resize((620, 620), Image.LANCZOS)
sp.paste(g, ((1284 - 620) // 2, (2778 - 620) // 2 - 80), g); sp.save('splash.png')
# preview
i = Image.open('icon.png'); a = Image.open('adaptive.png')
bg = Image.new('RGBA', a.size, (31, 56, 100, 255)); bg.alpha_composite(a)
m = Image.new('L', a.size, 0); ImageDraw.Draw(m).ellipse((199, 199, 825, 825), fill=255)
c = Image.new('RGB', a.size, 'white'); c.paste(bg.convert('RGB'), (0, 0), m)
row = Image.new('RGB', (1024 * 2 + 40 + 180, 1024), 'white'); row.paste(i, (0, 0)); row.paste(c, (1044, 0))
row.paste(i.resize((120, 120)), (2088, 0)); row.paste(i.resize((60, 60)), (2088, 150)); row.save('preview.png')

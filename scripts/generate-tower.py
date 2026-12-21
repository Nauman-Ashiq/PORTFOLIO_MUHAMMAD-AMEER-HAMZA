import math
from pathlib import Path
# Isometric projection of the same rotating floor plates used in the WebGL scene.
out=Path('public/media/tower.svg')
def point(x,y,z):
 return (300+(x-z)*.707*91, 272-y*.92*91+(x+z)*.36*91)
def pts(points):
 return ' '.join(f'{x:.1f},{y:.1f}' for x,y in points)
def poly(points,fill,stroke='none',width=1):
 return f'<polygon points="{pts(points)}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linejoin="round"/>'
parts=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 520">
<defs>
<radialGradient id="halo"><stop stop-color="#593489" stop-opacity=".55"/><stop offset="1" stop-color="#1b102c" stop-opacity="0"/></radialGradient>
<linearGradient id="plate" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c0a0ef"/><stop offset=".32" stop-color="#69508d"/><stop offset=".62" stop-color="#342149"/><stop offset="1" stop-color="#9470be"/></linearGradient>
<linearGradient id="side" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="#2b1a3c"/><stop offset=".5" stop-color="#7652a1"/><stop offset="1" stop-color="#261636"/></linearGradient>
<filter id="glow" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
</defs><ellipse cx="300" cy="270" rx="285" ry="246" fill="url(#halo)"/>''']
parts.append('<g stroke="#a06aff" fill="none" opacity=".35">')
for r in [158,171,187]:
 parts.append(f'<ellipse cx="300" cy="433" rx="{r}" ry="{r*.28:.1f}" stroke-width="1"/>')
parts.append('</g>')
for i in range(34):
 y=i*.115-1.75;a=i*.115;s=1.32-(i/34)**1.5*.52
 def corner(x,z,h=0):
  xx=x*math.cos(a)+z*math.sin(a);zz=-x*math.sin(a)+z*math.cos(a)
  return point(xx,y+h,zz)
 top=[corner(-s,-.78*s),corner(s,-.78*s),corner(s,.78*s),corner(-s,.78*s)]
 bottom=[corner(-s,-.78*s,-.04),corner(s,-.78*s,-.04),corner(s,.78*s,-.04),corner(-s,.78*s,-.04)]
 # Paint side faces in depth order, then the top surface.
 sides=[(0,1),(1,2),(2,3),(3,0)]
 sides.sort(key=lambda pair:sum(top[j][1] for j in pair))
 for j,k in sides:
  parts.append(poly([top[j],top[k],bottom[k],bottom[j]],'url(#side)','#8658b7',.65))
 parts.append(poly(top,'url(#plate)','#bd93f6',.9))
 parts.append(f'<polyline points="{pts(top+[top[0]])}" fill="none" stroke="#a86dff" stroke-width="2.4" opacity=".7" filter="url(#glow)"/>')
 parts.append(f'<polyline points="{pts(top+[top[0]])}" fill="none" stroke="#c398ff" stroke-width=".8"/>')
parts.append('</svg>')
out.write_text(''.join(parts),encoding='utf-8')

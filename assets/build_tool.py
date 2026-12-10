"""First-person VX-01 extractor. Original Blender-authored hard-surface model."""
from build_assets import *
reset()
steel=mat('Bead blasted titanium',(.34,.38,.39),.82,.29)
black=mat('Graphite ceramic',(.085,.1,.105),.45,.36)
soft=mat('Textured grip',(.045,.05,.052),.05,.93)
amber=mat('Safety ochre',(.85,.38,.105),.4,.43)
silver=mat('Machined aluminum',(.64,.67,.65),.85,.24)
led=mat('Status phosphor',(.65,.86,.78),.3,.19)
# Rear cyclone engine and layered machined casing.
cyl('Cyclone motor',(0,0,.13),.19,.63,black,'z',40)
cyl('Motor collar',(0,0,.39),.205,.065,steel,'z',40)
cyl('Rear cap',(0,0,.49),.17,.12,black,'z',40)
box('Structural receiver',(0,.03,-.18),(.43,.37,.55),steel,.065)
box('Ceramic service panel',(.223,.015,-.18),(.025,.24,.39),black,.024)
box('Safety plate',(.239,.02,-.19),(.009,.11,.28),amber,.009)
for z in [-.31,-.06]:
 for y in [-.075,.105]:cyl('Torx fastener',(.247,y,z),.017,.014,silver,'x',6)
for i in range(9):
 z=-.05+i*.043
 box('Cooling fin',(-.18,0,z),(.055,.31,.019),black,.006)
# Top grip bridge and display bezel.
box('OLED bezel',(0,.245,-.14),(.28,.08,.29),black,.027)
box('Display glass',(0,.289,-.14),(.226,.012,.228),led,.008)
for x in [-.13,.13]:box('Carry handle mount',(x,.2,.24),(.04,.17,.07),steel,.014)
box('Upper bridge',(0,.3,.24),(.31,.05,.075),soft,.024)
# Tapered steel extension, locking rings and wide rectangular floor nozzle.
cyl('Suction tube',(0,-.025,-.71),.125,.68,steel,'z',40)
for z in [-.4,-.57,-.96]:cyl('Tube clamp',(0,-.025,z),.145,.045,black,'z',40)
box('Intake transition',(0,-.06,-1.12),(.41,.24,.32),steel,.07)
box('Broad intake housing',(0,-.08,-1.35),(.73,.23,.3),black,.06)
box('Upper armor',(0,.047,-1.35),(.68,.035,.22),steel,.025)
box('Intake aperture',(0,-.08,-1.512),(.59,.12,.015),soft,.018)
for x in [-.28,-.14,0,.14,.28]:box('Intake tooth',(x,-.105,-1.528),(.013,.08,.035),silver,.005)
for x in [-.3,.3]:box('Safety corner',(x,-.06,-1.49),(.055,.16,.045),amber,.01)
for x in [-.23,.23]:cyl('Nozzle roller',(x,-.22,-1.3),.07,.065,soft,'x',16)
# Trigger grip and reinforced corrugated recovery hose.
box('Grip neck',(0,-.255,.05),(.13,.2,.18),steel,.03)
g=box('Pistol grip',(0,-.42,.12),(.15,.27,.18),soft,.04);g.rotation_euler[0]=-.23
curve('Lower hose',[(0,-.3,.34),(.2,-.55,.45),(.4,-.68,.7),(.45,-.9,1)],.11,soft)
for i in range(15):
 t=i/14
 cyl('Hose reinforcement',(.08+t*.36,-.4-t*.43,.36+t*.52),.119,.025,black,'z',24)
# Small industrial panel details, screws, side rails.
for x in [-.225,.225]:
 box('Side rail',(x,.06,-.32),(.018,.075,.2),silver,.008)
 for z in [-.41,.06]:cyl('Case screw',(x,0,z),.015,.025,silver,'x',6)
box('Manufacturer badge',(.244,.095,.05),(.01,.045,.09),silver,.006)
export('extractor')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__),'extractor.blend'))
if not bpy.app.binary_path:
 import sys
 sys.stdout.flush()
 os._exit(0)

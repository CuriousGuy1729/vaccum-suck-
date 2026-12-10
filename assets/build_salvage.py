"""Close-up salvage set, modeled for first-person scale in Blender 4.2."""
from build_assets import *
paper=mat('Recycled paper',(.62,.62,.56),0,.96)
ink=mat('Faded print',(.25,.3,.28),0,.96)
card=mat('Corrugated kraft',(.42,.32,.22),0,.98)
tape=mat('Packing tape',(.52,.42,.29),.05,.57)
canpaint=mat('Weathered oxblood label',(.42,.16,.105),.5,.43)
green=mat('Bottle green PET',(.19,.33,.27),.2,.27)
plastic=mat('Charcoal polymer',(.13,.17,.15),.1,.76)

def can():
 reset();cyl('Aluminum vessel',(0,0,0),.061,.22,canpaint,vertices=32)
 for y in [-.115,.115]:cyl('Rolled rim',(0,y,0),.063,.012,metal,vertices=32)
 cyl('Can lid',(0,.114,0),.057,.012,silver if 'silver' in globals() else metal,vertices=32)
 cyl('Lower rim',(0,-.12,0),.056,.02,metal,vertices=32)
 box('Faded label',(0,0,.061),(.063,.105,.001),paper,.001)
 for y in [-.026,0,.027]:box('Label ink',(0,y,.062),(.044,.008,.001),ink,.001)
 bpy.ops.mesh.primitive_torus_add(major_radius=.014,minor_radius=.003,major_segments=16,minor_segments=6,location=cv((0,.123,0)));finish(bpy.context.object,'Pull tab',metal)
 export('can')
def bottle():
 reset();cyl('Bottle body',(0,-.025,0),.052,.235,green,vertices=24)
 sphere('Shoulder',(0,.09,0),(.052,.065,.052),green)
 cyl('Neck',(0,.14,0),.022,.09,green,vertices=20);cyl('Screw cap',(0,.19,0),.025,.027,plastic,vertices=20)
 cyl('Paper sleeve',(0,-.03,0),.053,.085,paper,vertices=24)
 for y in [-.052,-.04,-.028]:box('Sleeve type',(0,y,.053),(.034,.004,.001),ink,.0005)
 for y in [-.12,-.105,.045]:cyl('Reinforced crease',(0,y,0),.053,.006,green,vertices=24)
 export('bottle')
def papers():
 reset();verts=[];faces=[];n=5
 for z in range(n):
  for x in range(n):
   px=(x/(n-1)-.5)*.27;pz=(z/(n-1)-.5)*.32;y=math.sin(x*2.7+z)*.009+abs(px)*.04;verts.append(cv((px,y,pz)))
 for z in range(n-1):
  for x in range(n-1):
   a=z*n+x;faces.extend([(a,a+1,a+n+1),(a,a+n+1,a+n)])
 mesh=bpy.data.meshes.new('Crumpled paper');mesh.from_pydata(verts,[],faces);o=bpy.data.objects.new('Discarded newspaper',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(paper)
 sol=o.modifiers.new('Paper thickness','SOLIDIFY');sol.thickness=.001
 for z in [-.08,-.05,-.02,.01,.04]:box('Faded newsprint',(0,.019,z),(.16,.0006,.007),ink,.0001)
 export('paper')
def cardboard():
 reset();box('Kraft carton',(0,0,0),(.4,.3,.35),card,.006)
 box('Top fold seam',(0,.153,0),(.004,.001,.33),ink,.001)
 box('Packing tape top',(0,.154,0),(.08,.001,.35),tape,.001)
 for z in [-.176,.176]:box('Packing tape wrap',(0,.06,z),(.08,.18,.001),tape,.001)
 box('Shipping label',(.115,.155,.02),(.12,.001,.14),paper,.001)
 for x in [.07,.082,.1,.11,.119,.135,.144,.154]:box('Barcode',(x,.156,.02),(.003,.001,.07),ink,.0001)
 export('cardboard')
def binprop():
 reset();box('Molded refuse bin',(0,0,0),(.48,.61,.45),plastic,.035);box('Bin lid',(0,.33,0),(.52,.08,.49),dark,.025);box('Lid handle',(0,.39,0),(.19,.04,.04),rubber,.015)
 for x in [-.19,.19]:cyl('Bin wheel',(x,-.29,.2),.075,.045,rubber,'x',16)
 box('Identification plate',(0,.07,.232),(.16,.19,.005),paper,.01)
 for x in [-.11,.11]:box('Front rib',(x,-.06,.233),(.02,.34,.01),dark,.006)
 export('bin')
can();bottle();papers();cardboard();binprop()
if not bpy.app.binary_path:
 import sys
 sys.stdout.flush()
 os._exit(0)

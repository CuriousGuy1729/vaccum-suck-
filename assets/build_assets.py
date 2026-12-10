"""Original VACUUM KING assets. Run with Blender 4.2 Python or pip bpy 4.2.
All geometry is authored here, UV mapped, beveled and exported to local GLBs.
Coordinates in model helpers use Three.js Y-up, converted for Blender Z-up.
"""
import bpy, math, os
from mathutils import Vector
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../public/assets'))
os.makedirs(OUT,exist_ok=True)
def mat(name,color,metal=0,rough=.5,alpha=1):
 color=tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in color)
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,alpha);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,alpha);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if alpha<1:p.inputs['Alpha'].default_value=alpha;m.surface_render_method='DITHERED'
 return m
orange=mat('Saffron enamel',(.95,.39,.12),.25,.31);yellow=mat('Warm highlight',(.98,.66,.26),.2,.36);dark=mat('Deep forest powdercoat',(.055,.12,.095),.3,.45);rubber=mat('Soft charcoal rubber',(.035,.052,.043),0,.88);metal=mat('Brushed nickel',(.52,.64,.58),.75,.27);glass=mat('Smoked mint chamber',(.53,.7,.57),.12,.2,.42);light=mat('Power lime',(.68,.95,.35),.15,.3);wood=mat('Honey oak',(.57,.33,.14),0,.66);leaf=mat('Sage canopy',(.22,.43,.24),0,.91);leaf2=mat('Sunlit foliage',(.37,.52,.22),0,.92);cream=mat('Limestone',(.77,.75,.6),0,.85);blue=mat('Seafoam enamel',(.25,.56,.55),.3,.28)
def cv(p):return (p[0],-p[2],p[1])
def finish(o,name,m):o.name=name;o.data.materials.append(m);return o
def box(name,p,s,m,b=.04):
 bpy.ops.mesh.primitive_cube_add(size=1,location=cv(p));o=bpy.context.object;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if b:
  mod=o.modifiers.new('Machined soft edges','BEVEL');mod.width=b;mod.segments=3;mod=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return finish(o,name,m)
def cyl(name,p,r,h,m,axis='y',vertices=24):
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=h,location=cv(p));o=bpy.context.object
 if axis=='x':o.rotation_euler[1]=math.pi/2
 elif axis=='z':o.rotation_euler[0]=math.pi/2
 b=o.modifiers.new('Rounded rims','BEVEL');b.width=.015;b.segments=2;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 for f in o.data.polygons:f.use_smooth=True
 return finish(o,name,m)
def sphere(name,p,scale,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,location=cv(p));o=bpy.context.object;o.scale=(scale[0],scale[2],scale[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for f in o.data.polygons:f.use_smooth=True
 return finish(o,name,m)
def curve(name,points,r,m):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;c.resolution_u=12;s=c.splines.new('BEZIER');s.bezier_points.add(len(points)-1)
 for bp,p in zip(s.bezier_points,points):bp.co=cv(p);bp.handle_left_type='AUTO';bp.handle_right_type='AUTO'
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def reset():bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def export(name):
 # Apply all modifiers and generate portable UVs. No external textures required.
 for o in list(bpy.context.scene.objects):
  bpy.context.view_layer.objects.active=o;o.select_set(True)
  if o.type=='CURVE':bpy.ops.object.convert(target='MESH')
  if o.type=='MESH':
   for modifier in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=modifier.name)
   bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(island_margin=.02);bpy.ops.object.mode_set(mode='OBJECT')
  o.select_set(False)
 bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_extras=True)
 print('EXPORTED',name)
 if name=='vacuum':bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__),'vacuum.blend'))
def vacuum():
 reset();box('Suspended chassis',(0,.37,.05),(.86,.22,1.1),dark,.08);box('Motor housing',(0,.76,.18),(.8,.65,.82),orange,.12);box('Lid seam',(0,1.07,.18),(.79,.045,.8),dark,.025);box('Rounded top cover',(0,1.12,.18),(.78,.09,.79),yellow,.055)
 for x in [-.45,.45]:
  cyl('Tread wheel',(x,.3,.25),.3,.17,rubber,'x');cyl('Machined wheel hub',(x*1.04,.3,.25),.19,.18,metal,'x');cyl('Orange hubcap',(x*1.06,.3,.25),.105,.19,orange,'x');cyl('Axle bolt',(x*1.08,.3,.25),.035,.2,dark,'x',6)
  for j in range(18):
   a=j*math.tau/18;o=box('Tread block',(x,.3+math.sin(a)*.293,.25+math.cos(a)*.293),(.18,.04,.065),rubber,.009);o.rotation_euler[0]=-a
 for x in [-.28,.28]:cyl('Front caster',(x,.14,-.47),.12,.1,rubber,'x',16)
 cyl('Tank lower collar',(0,.51,-.41),.3,.12,dark);cyl('Transparent dust vessel',(0,.77,-.41),.282,.45,glass);cyl('Cyclone core',(0,.76,-.41),.09,.4,metal);cyl('Tank upper collar',(0,1.02,-.41),.31,.1,yellow)
 for x in [-.2,.2]:box('Tank latch',(x,.93,-.63),(.065,.2,.04),metal,.014)
 for x in [-.15,.15]:box('Handle riser',(x,1.2,.2),(.065,.16,.07),dark,.02)
 box('Carry handle',(0,1.27,.2),(.37,.07,.08),rubber,.035)
 for x in [-.24,-.12,0,.12,.24]:box('Rear motor vent',(x,.8,.604),(.045,.28,.027),dark,.018)
 for x in [-.19,0,.19]:box('Charge indicator',(x,1.177,.43),(.1,.015,.045),light,.007)
 box('Brand plaque',(0,.83,.627),(.25,.08,.015),metal,.01)
 pts=[(.29,.72,-.35),(.49,.55,-.68),(.4,.3,-.94),(0,.22,-1.16)];curve('Flexible suction hose',pts,.095,rubber)
 for j in range(15):
  t=j/14;xx=.32+math.sin(t*math.pi)*.15;yy=.65-t*.4;zz=-.45-t*.5;sphere('Hose rib',(xx,yy,zz),(.106,.035,.108),dark)
 box('Nozzle swivel',(0,.24,-1.15),(.21,.2,.27),metal,.06);box('Wide intake',(0,.14,-1.35),(.76,.2,.4),orange,.07);box('Rubber intake lip',(0,.08,-1.54),(.68,.075,.03),rubber,.014)
 for x in [-.24,.24]:box('Intake wear plate',(x,.255,-1.38),(.12,.02,.15),metal,.015)
 export('vacuum')
def bench():
 reset()
 for x in [-.68,.68]:
  for z in [-.26,.26]:box('Cast iron leg',(x,.27,z),(.08,.54,.09),dark,.02)
  box('Back support',(x,.8,-.3),(.08,.7,.08),dark,.02);curve('Armrest',[(x,.65,.3),(x,.92,.18),(x,.94,-.18),(x,.88,-.3)],.035,dark)
 for z in [-.24,0,.24]:box('Seat slat',(0,.57,z),(1.85,.095,.19),wood,.025)
 for y in [.84,1.08]:box('Back slat',(0,y,-.33),(1.85,.18,.085),wood,.025)
 for x in [-.68,.68]:
  for y in [.84,1.08]:sphere('Fastener',(x,y,-.276),(.025,.025,.013),metal)
 export('bench')
def tree():
 reset();cyl('Trunk',(0,1.3,0),.13,2.6,wood,vertices=12);curve('Branch',[(0,1.4,0),(.35,1.9,.1),(.7,2.3,.1)],.065,wood)
 for i,(p,s) in enumerate([((0,2.65,0),(1.05,1.15,.9)),((.6,2.3,.16),(.7,.8,.75)),((-.6,2.35,.1),(.65,.75,.7))]):sphere('Crown',p,s,leaf if i%2==0 else leaf2)
 export('tree')
def cart():
 reset();cyl('Basket lower rim',(0,.65,0),.1,.02,metal)
 for x in [-.34,.34]:
  for z in [-.4,.4]:cyl('Cart wheel',(x,.12,z),.11,.08,rubber,'x',12);box('Wheel fork',(x,.24,z),(.05,.2,.07),metal,.01)
  curve('Side frame',[(x,.25,.45),(x,.35,-.5),(x,.7,-.35),(x,1.15,.4)],.025,metal)
 for y in [.55,1.02]:curve('Basket rail',[(-.35,y,.34),(-.35,y,-.48),(.35,y,-.48),(.35,y,.34)],.025,metal)
 for x in [-.32,-.16,0,.16,.32]:curve('Wire base',[(x,1.02,-.48),(x,.55,-.4),(x,.55,.34),(x,1.02,.34)],.012,metal)
 for z in [-.45,-.3,-.15,0,.15,.3]:curve('Wire side',[(-.35,1.02,z),(-.35,.55,z),(.35,.55,z),(.35,1.02,z)],.012,metal)
 curve('Handle',[(-.35,1.02,.34),(-.35,1.21,.57),(.35,1.21,.57),(.35,1.02,.34)],.035,orange);export('cart')
def car():
 reset();box('Car lower body',(0,.49,0),(1.65,.55,3.3),blue,.24);box('Passenger cabin',(0,.98,.12),(1.4,.67,1.7),blue,.25);box('Windshield',(0,1.13,-.69),(1.16,.38,.035),glass,.08);box('Rear window',(0,1.13,.96),(1.16,.35,.035),dark,.065)
 for x in [-.71,.71]:
  box('Side window',(x,1.12,.08),(.022,.35,1.32),dark,.065);box('Door pillar',(x*1.02,1.1,.15),(.04,.45,.065),blue,.01)
  for z in [-.95,.96]:cyl('Tire',(x,.31,z),.32,.27,rubber,'x');cyl('Alloy hub',(x*1.15,.31,z),.18,.035,metal,'x')
 for x in [-.55,.55]:box('Headlamp',(x,.58,-1.64),(.32,.17,.04),yellow,.04);box('Taillamp',(x,.58,1.64),(.3,.13,.04),orange,.025)
 box('Front bumper',(0,.32,-1.67),(1.45,.12,.1),metal,.04);box('Grille',(0,.53,-1.67),(.5,.17,.04),dark,.03);export('car')
def machine():
 reset();box('Machine platform',(0,.12,0),(1.8,.24,1.4),dark,.06);box('Generator housing',(0,.8,0),(1.6,1.2,1.2),yellow,.12);cyl('Turbine end',(0,.85,-.64),.48,.12,metal,'z');cyl('Fan center',(0,.85,-.72),.1,.08,dark,'z')
 for j in range(8):
  a=j*math.tau/8;o=box('Fan blade',(math.sin(a)*.26,.85+math.cos(a)*.26,-.73),(.12,.42,.03),dark,.025);o.rotation_euler[1]=a
 for i in range(6):box('Cooling fins',(.82,.45+i*.13,0),(.03,.045,.8),dark,.012)
 curve('Exhaust',[(.4,1.4,.3),(.4,1.9,.3),(.4,2,.6)],.07,metal);box('Control panel',(-.3,1.45,.15),(.5,.09,.4),dark,.03)
 for x in [-.42,-.27,-.12]:sphere('Button',(x,1.51,.15),(.04,.02,.04),light)
 export('generator')
def crystal():
 reset();cyl('Energy pedestal',(0,.16,0),.5,.32,dark);cyl('Energy ring',(0,.34,0),.45,.06,light)
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=cv((0,1,0)));o=bpy.context.object;o.scale=(.4,.4,.7);finish(o,'Faceted energy core',blue);export('crystal')
if __name__ == '__main__':
 vacuum();bench();tree();cart();car();machine();crystal()
 # Avoid the embedded pip runtime's shutdown crash after synchronous exports.
 if not bpy.app.binary_path:
  import sys
  sys.stdout.flush()
  os._exit(0)

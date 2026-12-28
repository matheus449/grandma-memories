# Original, reusable low-poly studio models. Run with Blender 4.x --background.
import bpy, math, json, base64, struct, os
from mathutils import Vector
from pathlib import Path
from math import pi, sin, cos
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
models={}
def mat(hex):
    name='GM_'+hex.lstrip('#')
    m=bpy.data.materials.get(name)
    if not m:
        m=bpy.data.materials.new(name)
        h=hex.lstrip('#');m.diffuse_color=(*[int(h[i:i+2],16)/255 for i in (0,2,4)],1)
    return m
def color(o,c):
    o.data.materials.append(mat(c));return o
def cube(x,y,z,dx,dy,dz,c,bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+dz/2));o=bpy.context.object;o.dimensions=(dx,dy,dz)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel>0:
        mod=o.modifiers.new('Soft hand-finished edges','BEVEL');mod.width=min(bevel,dx*.22,dy*.22,dz*.22);mod.segments=2
    return color(o,c)
def cyl(x,y,z,r,depth,c,r2=None,segments=24):
    bpy.ops.mesh.primitive_cone_add(vertices=segments,radius1=r,radius2=r if r2 is None else r2,depth=depth,location=(x,y,z+depth/2))
    return color(bpy.context.object,c)
def ball(x,y,z,r,c,scale=(1,1,1),segments=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=10,radius=r,location=(x,y,z))
    o=bpy.context.object;o.scale=scale;return color(o,c)
def tube(points,r,c,closed=False,res=8):
    # Smooth, round metal/wood curves without expensive subdivisions.
    cv=bpy.data.curves.new('GM curve','CURVE');cv.dimensions='3D';cv.resolution_u=3;cv.bevel_depth=r;cv.bevel_resolution=2
    sp=cv.splines.new('POLY');sp.points.add(len(points)-1)
    for p,v in zip(sp.points,points):p.co=(*v,1)
    sp.use_cyclic_u=closed;o=bpy.data.objects.new('Tube',cv);bpy.context.collection.objects.link(o);cv.materials.append(mat(c));return o
def ring(cx,cy,cz,r,minor,c,axis='z',segments=40):
    if axis=='z':pts=[(cx+r*cos(i*2*pi/segments),cy+r*sin(i*2*pi/segments),cz) for i in range(segments)]
    else:pts=[(cx+r*cos(i*2*pi/segments),cy,cz+r*sin(i*2*pi/segments)) for i in range(segments)]
    return tube(pts,minor,c,True)
def lathe(profile,c,segments=40):
    vs=[(r*cos(i*2*pi/segments),r*sin(i*2*pi/segments),z) for z,r in profile for i in range(segments)]
    fs=[]
    for j in range(len(profile)-1):
        for i in range(segments):fs.append((j*segments+i,j*segments+(i+1)%segments,(j+1)*segments+(i+1)%segments,(j+1)*segments+i))
    mesh=bpy.data.meshes.new('Turned profile');mesh.from_pydata(vs,[],fs);mesh.update();o=bpy.data.objects.new('Turned profile',mesh);bpy.context.collection.objects.link(o);return color(o,c)
def clear():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def store(name):
    deps=bpy.context.evaluated_depsgraph_get();flat=[]
    for obj in list(bpy.context.scene.objects):
        if obj.type not in {'MESH','CURVE'}:continue
        eo=obj.evaluated_get(deps);me=eo.to_mesh();me.calc_loop_triangles()
        for tri in me.loop_triangles:
            material=me.materials[tri.material_index] if len(me.materials) else None
            rgb=tuple(material.diffuse_color[:3]) if material else (.5,.5,.5)
            for ind in reversed(tri.vertices):
                v=obj.matrix_world@me.vertices[ind].co
                # Blender Z-up to the existing game's Y-up.
                flat.extend((v.x,v.z,v.y,*rgb))
        eo.to_mesh_clear()
    models[name]=base64.b64encode(struct.pack('<%sf'%len(flat),*flat)).decode()
    print('STUDIO',name,len(flat)//18,'triangles',flush=True);clear()
wood='#a57246';woodlight='#bf9360';wooddark='#805735';iron='#4f5450';brass='#b89553';cream='#e8d6ad'
# Slatted garden bench, subtly curved back and softly rounded timber.
for x in [-.60,.60]:
    for y in [-.23,.23]:cube(x,y,0,.105,.115,.56,wooddark,.014)
    cube(x,0,.12,.13,.57,.08,wood,.014)
    tube([(x,-.26,.52),(x,-.29,.9),(x,-.35,1.25)],.063,wooddark)
    tube([(x,-.28,.82),(x,-.02,.78),(x,.31,.78),(x,.30,.48)],.045,wood)
for i in range(5):
    cube(0,-.235+i*.118,.51,1.66,.102,.079,[wood,woodlight,'#aa794d'][i%3],.016)
for i in range(4):
    cube(0,-.31-i*.014,.69+i*.145,1.65,.072,.115,[woodlight,wood,'#b78b59'][i%3],.014)
for x in [-.61,.61]:
    for j in range(5):ball(x,-.235+j*.118,.595,.014,iron,(1,1,.4))
store('banco')
# Traditional hollow terracotta vase, actual lip, inner wall, incised bands.
lathe([(0,0),(0,.20),(.035,.25),(.14,.30),(.28,.37),(.48,.40),(.66,.33),(.75,.22),(.82,.21),(.86,.25),(.91,.245),(.92,.18),(.86,.177),(.78,.165),(.63,.20),(.44,.28),(.15,.215),(.045,.17),(.045,0)],'#c68a5e')
for z,r in [(.14,.30),(.48,.40),(.85,.235)]:ring(0,0,z,r,.009,'#a86542')
store('vaso')
# Enamel watering can: rolled opening, shaped spout with rose, strap handle.
lathe([(0,0),(0,.31),(.035,.36),(.46,.36),(.51,.33),(.53,.29),(.53,.21),(.49,.21),(.43,.28),(.05,.28),(.05,0)],'#688d81')
ring(0,0,.53,.25,.024,'#a8bbad');ring(0,0,.04,.35,.017,'#53796d')
tube([(.27,0,.16),(.42,0,.22),(.60,0,.35),(.80,0,.49)],.065,'#688d81')
o=cyl(.80,0,.46,.115,.095,'#8fae97',.10,20);o.rotation_euler[1]=.9
tube([(-.28,0,.10),(-.48,0,.13),(-.59,0,.28),(-.54,0,.51),(-.37,0,.54)],.05,'#466c63')
tube([(-.20,0,.50),(-.20,0,.66),(0,0,.73),(.20,0,.66),(.20,0,.50)],.034,'#819f91')
store('regador')
# Vintage step-through bicycle with real tires, spokes, frame, chain and crank.
for x in [-.56,.56]:
    ring(x,0,.40,.345,.052,'#3d3d37','y')
    ring(x,0,.40,.301,.017,'#b8b7a2','y')
    for j in range(18):
        a=j*2*pi/18;tube([(x,0,.40),(x+.297*cos(a),0,.40+.297*sin(a))],.007,'#979a90')
    tube([(x,-.11,.40),(x,.11,.40)],.035,'#79796c')
red='#a66f68'
for a,b in [((-.56,0,.40),(-.24,0,.66)),((-.56,0,.40),(-.03,0,.32)),((-.24,0,.66),(-.03,0,.32)),((-.03,0,.32),(.38,0,.78)),((.38,0,.78),(.56,0,.40)),((-.24,0,.66),(.38,0,.78))]:tube([a,b],.038,red)
tube([(-.24,0,.64),(-.25,0,.93)],.030,iron)
ball(-.25,0,.94,.14,'#55483a',(1.15,.58,.32))
tube([(.38,0,.78),(.40,0,1.00),(.47,0,1.05)],.024,'#9eada4')
tube([(.47,-.24,1.04),(.44,0,1.05),(.47,.24,1.04)],.025,'#635b50')
ring(-.03,.055,.32,.104,.011,'#8d8f83','y',24)
tube([(-.54,.06,.45),(-.03,.06,.425),(-.03,.06,.215),(-.54,.06,.35)],.013,iron,True)
tube([(-.03,-.10,.32),(.09,-.15,.23)],.018,iron);cube(.09,-.15,.21,.12,.07,.028,iron,.007)
store('bicicleta')
# A washline with turned wooden posts, cloth folds and pegs.
for x in [-.68,.68]:
    cube(x,0,0,.12,.13,1.53,wood,.018);cube(x,0,1.49,.17,.17,.075,woodlight,.012)
tube([(-.68,0,1.42),(-.35,0,1.38),(0,0,1.36),(.35,0,1.38),(.68,0,1.42)],.012,'#d6c4a0')
for xc,width,h,col in [(-.30,.47,.51,'#f3e8d2'),(.25,.43,.64,'#6d909c')]:
    vs=[];fs=[];n=14;m=5
    for j in range(m+1):
        for i in range(n+1):
            u=i/n;v=j/m;vs.append((xc+(u-.5)*width,.025*sin(u*8*pi)*(1-v),1.40-v*h-.018*sin(u*pi)))
    for j in range(m):
        for i in range(n):
            k=j*(n+1)+i;fs.append((k,k+1,k+n+2,k+n+1))
    me=bpy.data.meshes.new('Hanging fabric');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('Laundry',me);bpy.context.collection.objects.link(o);color(o,col)
    for x in [xc-width*.35,xc+width*.35]:cube(x,0,1.36,.025,.04,.095,'#aa8655',.005)
store('varal')
# Original stone fountain, modeled as nested, turned limestone profiles.
lathe([(0,0),(0,.93),(.08,.93),(.13,.84),(.18,.84),(.18,.79),(.26,.79),(.30,.70),(.34,.70),(.34,.64),(.49,.64),(.56,.72),(.62,.76),(.70,.76),(.73,.68),(.70,.62),(.58,.59),(.40,.55),(.38,0)],'#b9b8a5',48)
lathe([(.38,0),(.38,.60),(.48,.60),(.48,0)],'#77b6ba',48)
for z,r in [(.10,.85),(.30,.74),(.70,.728)]:ring(0,0,z,r,.016,'#ded8c2')
lathe([(.48,0),(.48,.13),(.53,.16),(.57,.13),(.66,.075),(.84,.075),(.88,.13),(.92,.13),(.94,.05),(.94,0)],'#d3ccb4')
store('fountain')
# Swing constructed from carved beams, metal fittings and chain links.
for x in [-.68,.68]:
    cube(x,0,0,.13,.17,1.75,wooddark,.018);cube(x,0,.01,.22,.23,.08,'#a6a095',.015)
cube(0,0,1.68,1.55,.20,.14,wood,.026)
for x in [-.34,.34]:
    for j in range(12):ring(x,0,.60+j*.088,.044,.009,iron,'y' if j%2 else 'z',12)
for k in range(4):cube(0,-.18+k*.12,.47,.83,.108,.075,woodlight,.014)
for x in [-.36,.36]:cube(x,0,.42,.065,.48,.05,wooddark,.01)
store('swing')
out=Path(os.environ['GM_MODELS_OUT'])
out.write_text("/* Generated by art-source/build-models.py using Blender 4.3. Original mesh data. */\nconst GMStudioModels="+json.dumps(models,separators=(',',':'))+";\n",encoding='utf8')

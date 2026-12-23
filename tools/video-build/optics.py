"""Tutti's mechanical ring, modelled and animated in Blender's world space (Z up)."""
import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from math import sin, cos, pi, tau

parser = argparse.ArgumentParser()
parser.add_argument('--output', required=True)
parser.add_argument('--shot', choices=['ring','macro','top','needle','slots','wave','dots'], default='ring')
parser.add_argument('--first', type=int, default=0)
parser.add_argument('--last', type=int, default=150)
parser.add_argument('--samples', type=int, default=16)
parser.add_argument('--scale', type=int, default=100)
parser.add_argument('--proof', action='store_true')
parser.add_argument('--cpu', action='store_true')
p = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
out = Path(p.output).resolve() / p.shot
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('METAL', 'OPTIX', 'CUDA', 'HIP'):
    if p.cpu: break
    try:
        devices = prefs.get_devices_for_type(backend)
        if not any(d.type == backend for d in devices): continue
        prefs.compute_device_type = backend
        for device in devices: device.use = device.type == backend
        s.cycles.device='GPU'
        break
    except TypeError:
        continue
s.cycles.samples = p.samples
s.cycles.max_bounces = 5
s.cycles.diffuse_bounces = 1
s.cycles.glossy_bounces = 3
s.cycles.transmission_bounces = 3
s.cycles.use_denoising = True
s.cycles.denoising_use_gpu = not p.cpu
s.cycles.sample_clamp_indirect = 2.8
s.cycles.use_adaptive_sampling = False
s.render.use_persistent_data = True
s.render.resolution_x, s.render.resolution_y = 1920,1080
s.render.resolution_percentage=p.scale
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality = 99
s.render.fps = 30
s.render.use_motion_blur = not p.proof
s.render.motion_blur_shutter = .42
s.view_settings.view_transform = 'AgX'
s.view_settings.look = 'AgX - Medium High Contrast'
s.view_settings.exposure = -.84
s.world = bpy.data.worlds.new('Studio')
s.world.color=(.026,.029,.046)

def coat(name,col,m=.0,r=.28,beam=0.0,grain=False,gloss=0.0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    links=mat.node_tree.links
    sh=nodes['Principled BSDF']
    sh.inputs['Base Color'].default_value=(*col,1)
    sh.inputs['Roughness'].default_value=r
    sh.inputs['Metallic'].default_value=m
    sh.inputs['Coat Weight'].default_value=gloss
    sh.inputs['Coat Roughness'].default_value=.12
    if beam:
        sh.inputs['Emission Color'].default_value=(*col,1)
        sh.inputs['Emission Strength'].default_value=beam
    if grain:
        tex=nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value=450
        tex.inputs['Detail'].default_value=2
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.22
        bump.inputs['Distance'].default_value=.0018
        links.new(tex.outputs['Fac'],bump.inputs['Height'])
        links.new(bump.outputs['Normal'],sh.inputs['Normal'])
    return mat

carbon=coat('Carbon',(.017,.019,.028),.78,.36,grain=True)
black=coat('Rubber',(.007,.008,.012),.05,.54,grain=True)
titanium=coat('Smoked titanium',(.084,.093,.108),.88,.29,grain=True)
polish=coat('Turned alloy',(.44,.455,.48),.94,.18)
ivory=coat('Porcelain',(.7,.66,.61),.3,.23,.1)
dial=coat('Face',(.025,.029,.039),.52,.38,grain=True)
red=coat('Signal enamel',(.74,.026,.004),.25,.275,.24,gloss=.7)
lamp=coat('Signal lens',(1,.026,.003),.06,.25,3.1,gloss=.65)
led=coat('Filament',(1,.062,.006),.1,.2,6)
white=coat('White lamp',(.86,.92,1),.02,.18,3)
amber=coat('Gold',(.9,.36,.05),.8,.25,.15)
cyan=coat('Green indicator',(.018,.54,.45),.2,.21,2)
def group(name,point=(0,0,0)):
    ob=bpy.data.objects.new(name,None)
    s.collection.objects.link(ob)
    ob.location=point
    return ob

def surface(obj,mat,parent,width=.0):
    obj.data.materials.append(mat)
    if parent: obj.parent=parent
    for polygon in obj.data.polygons: polygon.use_smooth=True
    if width:
        bv=obj.modifiers.new('Machined radius','BEVEL')
        bv.width=width
        bv.segments=4
        bv.limit_method='ANGLE'
        wn=obj.modifiers.new('Flat faces','WEIGHTED_NORMAL')
        wn.keep_sharp=True
    return obj

def cyl(rad,z,h,mat,parent=None,xy=(0,0),width=.008,seg=192):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg,radius=rad,depth=h,location=(*xy,z))
    return surface(bpy.context.object,mat,parent,width)

def tor(rad,z,bore,mat,parent=None,xy=(0,0),seg=192):
    bpy.ops.mesh.primitive_torus_add(major_segments=seg,minor_segments=16,major_radius=rad,minor_radius=bore,location=(*xy,z))
    return surface(bpy.context.object,mat,parent)

def box(pos,size,mat,par=None,w=.006,az=0):
    bpy.ops.mesh.primitive_cube_add(location=pos)
    ob=bpy.context.object
    for v in ob.data.vertices:
        v.co.x*=size[0]/2
        v.co.y*=size[1]/2
        v.co.z*=size[2]/2
    ob.rotation_euler.z=az
    return surface(ob,mat,par,w)

def copy(ob,par,pos,az=0):
    inst=ob.copy()
    s.collection.objects.link(inst)
    inst.parent=par
    inst.location=pos
    inst.rotation_euler.z=az
    return inst

def radial(parent,r,z,width,length,h,mat,n,phase=0,omit=0):
    base=None
    for i in range(n):
        if omit and i%omit==0: continue
        a=-i*tau/n+phase
        xyz=(-sin(a)*r,cos(a)*r,z)
        if base is None:base=box(xyz,(width,length,h),mat,parent,min(.005,h*.3),a)
        else:copy(base,parent,xyz,a)

def numeral(number,rad,z,ang,size,par,mat):
    f=bpy.data.curves.new('Scale','FONT')
    f.body=number
    f.align_x='CENTER'
    f.align_y='CENTER'
    f.size=size
    f.extrude=.0008
    f.offset=.001
    ob=bpy.data.objects.new('Index',f)
    s.collection.objects.link(ob)
    ob.location=(-rad*sin(ang),rad*cos(ang),z)
    ob.rotation_euler.z=ang
    ob.parent=par
    f.materials.append(mat)

def insert(parent,rad,ang):
    x,y=-sin(ang)*rad,cos(ang)*rad
    node=group('Signal node',(x,y,.0))
    node.parent=parent
    cyl(.303,.053,.091,black,node,width=.025,seg=96)
    cyl(.285,.101,.09,polish,node,width=.018,seg=96)
    cyl(.272,.139,.05,carbon,node,width=.014,seg=96)
    tor(.243,.168,.009,led,node,seg=96)
    cyl(.227,.158,.094,red,node,width=.027,seg=96)
    cyl(.196,.186,.054,lamp,node,width=.024,seg=96)
    tor(.207,.21,.004,polish,node,seg=96)
    for i in range(6):tor(.06+.021*i,.212,.0019,red,node,seg=64)
    return node

def ring():
    rim=group('Knurled outer bezel')
    model=group('Five on one ring')
    scale=group('Seconds')
    cyl(14,-.75,.25,black)
    cyl(3.17,-.39,.46,carbon,rim,width=.075)
    cyl(3.14,-.182,.13,polish,rim,width=.032)
    cyl(3.09,-.114,.105,titanium,rim,width=.03)
    cyl(3.0,-.068,.1,black,rim,width=.014)
    cyl(2.93,-.042,.092,carbon,rim,width=.016)
    tor(3.06,-.055,.011,red,rim)
    radial(rim,3.15,-.365,.029,.076,.36,titanium,240)
    radial(rim,2.775,.002,.024,.247,.016,polish,300,omit=5)
    radial(rim,2.775,.005,.025,.262,.014,ivory,60)
    tor(2.63,.003,.014,polish,rim)
    cyl(2.603,.003,.063,titanium,scale,width=.012)
    cyl(2.566,.024,.064,dial,scale,width=.009)
    tor(2.545,.058,.004,red,scale)
    radial(scale,2.433,.059,.012,.134,.012,titanium,240,omit=4)
    radial(scale,2.38,.06,.026,.217,.012,ivory,60,omit=5)
    radial(scale,2.433,.062,.044,.152,.014,lamp,12)
    for i in range(12):numeral('%02d'%(i*5),2.231,.058,-i*tau/12,.146,scale,ivory)
    tor(2.102,.054,.012,polish,scale)
    tor(2.013,.021,.035,led)
    cyl(2.069,.003,.078,black,model,width=.022)
    cyl(1.995,.04,.067,carbon,model,width=.018)
    for r in [1.01,1.04,1.83,1.85,1.89,1.912,1.934]:
        tor(r,.073,.004,titanium,model)
    tor(1.46,.079,.055,polish,model)
    tor(1.46,.117,.026,ivory,model)
    for i in range(5):insert(model,1.46,-i*tau/5)
    cyl(.94,.092,.043,titanium,model,width=.018)
    cyl(.91,.109,.047,black,model,width=.012)
    cyl(.87,.113,.049,dial,model,width=.022)
    tor(.866,.133,.004,polish,model)
    radial(model,.8,.139,.011,.044,.006,titanium,120)
    tor(.655,.14,.004,titanium,model)
    for j in range(8):tor(.24+j*.045,.138,.0025,titanium,model)
    hand=group('Sweep')
    box((0,1.41,.284),(.037,2.9,.032),red,hand,.009)
    box((0,2.377,.3),(.018,.787,.012),led,hand,.005)
    box((0,-.28,.284),(.079,.57,.048),polish,hand,.018)
    cyl(.153,.239,.154,titanium,hand,width=.022)
    cyl(.118,.317,.034,polish,hand,width=.01)
    cyl(.087,.336,.025,red,hand,width=.008)
    return rim,scale,model,hand

def light(pos,power,area,color,target=(0,0,0),tall=None):
    data=bpy.data.lights.new('Softbox','AREA')
    data.energy=power
    data.color=color
    data.shape='RECTANGLE'
    data.size=area
    data.size_y=tall or area
    ob=bpy.data.objects.new('Light',data)
    s.collection.objects.link(ob)
    ob.location=pos
    ob.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    return ob

light((-4.1,-2.7,5),450,3.4,(.86,.93,1.0),tall=2)
light((1,4,3),320,5,(.84,.92,1),tall=.9)
light((4,-.9,1.9),330,.54,(1,.083,.023),tall=5)
light((-4,1,.74),240,.4,(1,.15,.046),tall=4)
light((1.1,-3.8,1.24),84,2.3,(.65,.73,.96),tall=.36)
bpy.ops.object.camera_add()
cam=s.camera=bpy.context.object
cam.data.dof.use_dof=True
cam.data.dof.aperture_blades=9
cam.data.clip_start=.025

def place(f,eye,look,lens,stop,focus=None):
    cam.location=eye
    cam.rotation_euler=(Vector(look)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=lens
    cam.data.dof.aperture_fstop=stop
    cam.data.dof.focus_distance=(Vector(focus or look)-Vector(eye)).length
    for key in ('location','rotation_euler'):cam.keyframe_insert(data_path=key,frame=f)
    cam.data.keyframe_insert(data_path='lens',frame=f)
    for key in ('aperture_fstop','focus_distance'):cam.data.dof.keyframe_insert(data_path=key,frame=f)

def spin(obj,f,a):
    obj.rotation_euler.z=a
    obj.keyframe_insert(data_path='rotation_euler',frame=f)

def ease(v):
    v=min(1,max(0,v))
    return v*v*(3-2*v)

def build():
    rim,scale,model,hand=ring()
    for f in range(-1,153):
        t=f/150
        k=ease(t)
        a=-.2-2.7*k
        spin(rim,f,.09*t)
        spin(scale,f,-.22*k)
        spin(model,f,1.25*(1-k))
        spin(hand,f,-1.5-2*t-2.6*k)
        if p.shot=='macro':
            a=1.8+.88*k
            r=1.46
            look=(sin(a)*r,cos(a)*r,.19)
            eye=(look[0]+1.08-t*2.3,look[1]-3.2+1.2*t,1.06+.7*t)
            place(f,eye,look,76-15*t,1.1)
        elif p.shot=='top':
            v=-.6*(1-k)
            place(f,(v,-3.2*(1-k),6.2+4.88*k),(0,0,.11),33,.93+2*k)
        elif p.shot=='needle':
            a=-1.6+t*.76
            place(f,(4.7*cos(a),4.7*sin(a),1.21+1.35*k),(1.1,-1.93,.1),58-.6*t,.9)
        else:
            a=-1.2+.85*t
            place(f,(4.56*cos(a),4.56*sin(a),1.75+2.9*k),(.17,-.46,.15),37+5*k,1.2+1.8*k)

def height(obj,frame,value):
    obj.location.z=value
    obj.keyframe_insert(data_path='location',index=2,frame=frame)

def field():
    # 100 separate, spring-loaded, chamfered caps in sockets. Only one is lit.
    box((0,0,-1.1),(28,28,1.3),black,None,.09)
    caps=[]
    for i in range(10):
        for j in range(10):
            x=(j-4.5)*.66
            y=(i-4.5)*.66
            selected=(i==3 and j==5)
            key=group('Key',(x,y,0))
            box((0,0,-.4),(.611,.611,.842),titanium,key,.064)
            box((0,0,-.09),(.619,.619,.135),lamp if selected else polish,key,.042)
            box((0,0,.025),(.621,.621,.126),red if selected else carbon,key,.043)
            box((0,0,.081),(.525,.525,.02),lamp if selected else dial,key,.009)
            if selected:
                for angle in [pi*.25,-pi*.25]:
                    box((0,0,.093),(.045,.29,.012),black,key,.005,angle)
            else:
                box((0,-.186,.093),(.13,.012,.008),titanium,key,.003)
            caps.append((key,x,y,selected))
    for ob,x,y,selected in caps:
        for f in range(-2,154,2):
            t=f/150
            ripple=math.exp(-((t-.41-.062*(x+.5*y))/.122)**2)
            z=.12*ripple-.13
            if selected:
                z+=.335*ease(t*3.0) - .34*ease((t-.47)*9) + .20*ease((t-.63)*7)
            height(ob,f,z)
    for f in range(-1,153):
        t=f/150
        k=ease(t)
        angle=-1.15-.77*k
        target=(.33,-.99,.04)
        place(f,(.33+4.39*cos(angle),-.99+4.39*sin(angle),1.2+k*3.8),target,64-20*k,1.1+1.3*k,(.33,-.99,.15))

def skyline():
    # One pulse passes along forty milled bars. The light stays on the peak.
    box((0,0,-.52),(38,38,.8),carbon,None,.02)
    for row in range(5):
        for i in range(31):
            x=(i-15)*.27
            y=(row-2)*.31
            peak=i==17 and row==2
            column=group('Amplitude',(x,y,0))
            box((0,0,-1.79),(.229,.248,3.58),red if peak else titanium,column,.032)
            box((0,0,-.04),(.24,.254,.048),led if peak else polish,column,.017)
            box((0,0,-.004),(.235,.251,.04),lamp if peak else dial,column,.015)
            val=(.1+(.19+.12*row)*((sin(i*.82+row)+1.1)*.46)
                 + .12*(1+cos(i*2.1+row*3.2)))
            if peak:val=1.88
            for f in range(-2,154,2):
                t=f/150
                amp=ease((t-.23-x*.062-y*.09)*7)
                z=val*(.32+.68*amp)
                z+=.32*math.exp(-((t-.295-x*.062-y*.09)/.085)**2)
                height(column,f,z)
    for f in range(-1,153):
        t=f/150
        k=ease(t)
        angle=-2.7+1.52*k
        eye=(5.63*cos(angle),5.63*sin(angle),1.24+2.7*k)
        look=(-.44+.98*k,0,.52+.63*k)
        place(f,eye,look,48+6*k,1.5,(.54,0,.89+.59*k))

def channels():
    # Five physical lanes, each with a sliding carriage and a lit end stop.
    box((0,0,-.43),(23,23,.63),black,None,.04)
    cars=[]
    for i in range(5):
        y=(i-2)*.811
        rail=group('Track',(0,y,0))
        box((0,0,-.15),(8,.79,.16),carbon,rail,.035)
        box((0,0,-.098),(7.82,.59,.12),titanium,rail,.035)
        box((0,0,-.065),(7.63,.36,.11),black,rail,.03)
        for edge in (-1,1):
            box((0,.17*edge,-.004),(7.45,.029,.037),polish,rail,.012)
            for tick in range(-34,35):
                x=tick*.105
                box((x,.292*edge,-.027),(.009,.126 if tick%5==0 else .052,.01),
                    ivory if tick%5==0 else titanium,rail,.002)
        car=group('Slide',(0,y,0))
        box((0,0,.041),(1.1,.547,.16),polish,car,.045)
        box((0,0,.132),(1.06,.51,.108),red if i==2 else dial,car,.046)
        box((.382,0,.187),(.048,.368,.014),led if i==2 else white,car,.006)
        for j in range(6):
            box((-.339+.088*j,0,.183),(.022,.357,.023),red if i==2 else titanium,car,.011)
        cars.append(car)
    for f in range(-1,153):
        t=f/150
        k=ease(t)
        for i,obj in enumerate(cars):
            obj.location.x=(-2.2,.4,-1.4,-2.6,-.2)[i]+(2.7,1.6,3,1.1,1.74)[i]*ease((t-.088*i)*1.95)
            obj.keyframe_insert(data_path='location',index=0,frame=f)
        x=-1.2+2.7*ease((t-.18)*1.8)
        place(f,(x+3.75-4.7*k,-3.65,1.08+3.1*k),(x,0,.14),55-7*k,1.1+1.57*k)

{'dots':field,'wave':skyline,'slots':channels}.get(p.shot,build)()
for frame in ([0,75,150] if p.proof else range(p.first,p.last+1)):
    path=out/('%04d.jpg'%frame)
    if path.exists():continue
    s.frame_set(frame)
    s.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)

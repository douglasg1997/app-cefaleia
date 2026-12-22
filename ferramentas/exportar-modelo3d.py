import bpy, bmesh, mathutils, re, json, struct, gzip, sys, collections
OUT = sys.argv[sys.argv.index('--')+1]
ZMIN, XMAX = 1.40, 0.14
CAMADAS = {'1: Skeletal system':'ossos','4: Muscular system':'musculos','5: Cardiovascular system':'vasos',
           '7: Nervous system & Sense organs':'nervos','9: Regions of human body':'pele','8: Visceral systems':'seios'}
def todos(c): return list(c.all_objects)
itens = {}
for col in bpy.context.scene.collection.children:
    cam = CAMADAS.get(col.name)
    if not cam: continue
    for o in todos(col):
        if o.type not in ('MESH','CURVE') or o.name in itens: continue
        if re.search(r'\.(j|i|g|t|ol|or|el|er)(\.\d+)?$', o.name): continue
        c = cam; n = o.name.lower()
        if cam == 'seios' and not re.search(r'sinus', n): continue
        if cam == 'nervos':
            if re.search(r'eyeball|sclera|cornea|retina|\blens\b|\biris\b|vitreous|choroid|cochlea|semicircular|tympan|auricle|eardrum', n): c = 'sentidos'
            elif not re.search(r'nerve|ganglion|plexus|\broot\b|ramus|branch|chiasm|optic tract|spinal cord', n): c = 'cerebro'
        itens[o.name] = (o, c)
# curvas leves
for o,_ in itens.values():
    if o.type == 'CURVE':
        o.data.resolution_u = min(o.data.resolution_u, 3); o.data.bevel_resolution = 0
dg = bpy.context.evaluated_depsgraph_get()
def malha(o):
    ev = o.evaluated_get(dg)
    try: me = bpy.data.meshes.new_from_object(ev, depsgraph=dg)
    except Exception as e: return None
    if not me or not me.polygons: return None
    bm = bmesh.new(); bm.from_mesh(me); bm.transform(o.matrix_world)
    fora = [f for f in bm.faces if (lambda c: c.z < ZMIN or abs(c.x) > XMAX)(f.calc_center_median())]
    total = len(bm.faces)
    bmesh.ops.delete(bm, geom=fora, context='FACES')
    if not bm.faces or len(bm.faces) < max(4, total*0.12) and len(bm.faces) < 300: bm.free(); return None
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free(); return me
prontos = []
for nome,(o,cam) in itens.items():
    ms = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
    if max(v.z for v in ms) < 1.47: continue
    if abs(sum(v.x for v in ms)/8) > 0.12: continue
    me = malha(o)
    if me: prontos.append((nome, cam, me))
tris = collections.Counter()
for n,c,m in prontos: tris[c] += len(m.polygons)
print('ANTES', len(prontos), dict(tris))
ALVO = {'ossos':90000,'musculos':80000,'vasos':50000,'nervos':50000,'cerebro':50000,'sentidos':12000,'pele':30000,'seios':8000}
saida = []
for n,c,m in prontos:
    r = min(1.0, ALVO[c]/max(tris[c],1))
    if r < 0.98 and len(m.polygons) > 60:
        tmp = bpy.data.objects.new('tmp', m); bpy.context.scene.collection.objects.link(tmp)
        md = tmp.modifiers.new('d','DECIMATE'); md.ratio = max(r, 60/len(m.polygons))
        dg.update(); m2 = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(tmp); m = m2
    m.calc_loop_triangles()
    V = [tuple(v.co) for v in m.vertices]; T = [tuple(t.vertices) for t in m.loop_triangles]
    if T and len(V) < 65536: saida.append((n,c,V,T))
lo = [min(v[i] for s in saida for v in s[2]) for i in range(3)]
hi = [max(v[i] for s in saida for v in s[2]) for i in range(3)]
esc = max(hi[i]-lo[i] for i in range(3))/65000
pos, idx, pecas = bytearray(), bytearray(), []
for n,c,V,T in saida:
    pecas.append([n, c, len(pos)//6, len(V), len(idx)//2, len(T)*3])
    for v in V: pos += struct.pack('<3H', *[int(round((v[i]-lo[i])/esc)) for i in range(3)])
    for t in T: idx += struct.pack('<3H', *t)
head = json.dumps({'lo':lo,'escala':esc,'vertices':len(pos)//6,'pecas':pecas}, separators=(',',':')).encode()
head += b' ' * ((4 - (4+len(head)) % 4) % 4)
dados = struct.pack('<I', len(head)) + head + pos + (b'\0\0' if len(pos)%4 else b'') + idx
open(OUT+'/modelo.bin.gz','wb').write(gzip.compress(bytes(dados), 9))
json.dump([[p[0],p[1]] for p in pecas], open(OUT+'/nomes.json','w'))
print('DEPOIS', len(pecas), 'tris', len(idx)//6, 'MB', len(dados)/1e6, dict(collections.Counter(p[1] for p in pecas)))

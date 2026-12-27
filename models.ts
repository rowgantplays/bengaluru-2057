import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, SphereGeometry, ConeGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
function paint(g: BufferGeometry, c: string) {
  const n = g.toNonIndexed(), col = new Color(c), a = new Float32Array(n.attributes.position.count * 3)
  for (let i = 0; i < a.length; i += 3) col.toArray(a, i)
  n.deleteAttribute('uv'); n.setAttribute('color', new (n.attributes.position.constructor as any)(a, 3))
  return n
}
const B = (c: string, w: number, h: number, d: number, x = 0, y = 0, z = 0) => paint(new BoxGeometry(w, h, d).translate(x, y, z), c)
const wheel = (x: number, z: number, r = 0.3) => paint(new CylinderGeometry(r, r, 0.2, 10).rotateZ(Math.PI / 2).translate(x, r, z), '#111111')
const ball = (c: string, r: number, y: number) => paint(new SphereGeometry(r, 8, 6).translate(0, y, 0), c)
const join = (p: BufferGeometry[]) => mergeGeometries(p)
const four = (x: number, z: number, r?: number) => [wheel(x, z, r), wheel(-x, z, r), wheel(x, -z, r), wheel(-x, -z, r)]
const car = (c: string) => join([B(c, 1.1, .45, 2.3, 0, .55), B('#223344', 1, .4, 1.2, 0, .98, -.15), B(c, 1.02, .06, 1, 0, 1.2, -.15), B('#fff3b0', .9, .1, .05, 0, .62, 1.17), ...four(.55, .75)])
const two = (c: string, scooter: boolean) => join([B(c, .28, scooter ? .5 : .3, 1, 0, .55), wheel(0, .55), wheel(0, -.55), B('#222222', .7, .06, .06, 0, 1, .45), B('#2f4858', .4, .55, .3, 0, 1.1, -.15), ball('#d9a066', .17, 1.55)])
// vehicles face +z
export const VEHICLES = [car('#d8dde3'), car('#b3261e'), two('#111827', false), two('#0e7490', true),
  join([B('#f4c20d', 1.1, .35, 1.7, 0, 1.45), B('#1b7f3b', 1.1, .6, 1.7, 0, .65), B('#222222', .08, .5, .08, .5, 1.1, .7), B('#222222', .08, .5, .08, -.5, 1.1, .7), B('#222222', 1.05, .6, .1, 0, 1.1, -.8), wheel(0, .75, .28), wheel(.55, -.55, .28), wheel(-.55, -.55, .28)]),
  join([B('#1565a8', 1.5, .9, 4, 0, .95), B('#1d2b38', 1.52, .6, 3.8, 0, 1.7), B('#e8eef2', 1.5, .2, 4, 0, 2.1), ...four(.72, 1.4, .4)]),
  join([B('#e07b00', 1.4, 1.1, 1, 0, 1.2, 1.2), B('#223344', 1.3, .4, .05, 0, 1.5, 1.72), B('#8b8f94', 1.45, 1.3, 2.3, 0, 1.35, -.6), ...four(.68, 1.1, .4)])]
export const PEOPLE = ['#2563eb', '#be185d', '#f59e0b', '#047857'].map((c, i) => join([
  i % 2 ? paint(new ConeGeometry(.3, .8, 8).translate(0, .85, 0), c) : B(c, .42, .55, .24, 0, 1.05),
  B(c, .1, .5, .12, .27, 1.05), B(c, .1, .5, .12, -.27, 1.05), ball('#b97a56', .17, 1.52), ball('#1c1410', .14, 1.62)]))
export const LEG = join([B('#27303f', .13, .7, .15, 0, -.35)])

export function building(kind: string, floors: number, wall: string) {
  const H = 1.2, h = floors * H, p: BufferGeometry[] = []
  if (kind === 'Lane') return join([B('#45474d', 6, .08, 6, 0, .04), B('#ffffff', .15, .02, 2, 0, .09)])
  if (kind === 'Park') return join([B('#4f9a45', 5.8, .15, 5.8, 0, .08), B('#cbb994', 1, .03, 5.8, 0, .17), ...[-2, 2].flatMap(x => [B('#6b4a32', .25, 1.2, .25, x, .6, x), paint(new SphereGeometry(1, 7, 5).translate(x, 1.9, x), '#2f7d32')])])
  if (kind === 'Bus stop') return join([B('#c62828', 4, .15, 1.6, 0, 2), B('#9fb4c4', 4, 1.2, .1, 0, 1, -.7), B('#555555', .12, 2, .12, -1.8, 1, .6), B('#555555', .12, 2, .12, 1.8, 1, .6), B('#7a5230', 3, .15, .5, 0, .5, -.3)])
  if (kind === 'Metro station') return join([B('#9a9da3', .8, 3, .8, -1.8, 1.5), B('#9a9da3', .8, 3, .8, 1.8, 1.5), B('#c9ccd1', 5.8, .5, 3, 0, 3.2), B('#6a1b9a', 5.8, 1, 2.6, 0, 4), B('#dfe6ea', 6, .2, 3.2, 0, 4.7)])
  if (kind === 'Water works') return join([...[-1.2, 1.2].flatMap(x => [B('#777777', .25, 3, .25, x, 1.5, x), B('#777777', .25, 3, .25, x, 1.5, -x)]), paint(new CylinderGeometry(2, 2, 2, 14).translate(0, 4, 0), '#4ba3c7')])
  const glass = ['Office', 'IT park', 'glass'].includes(kind)
  p.push(B(wall, 5, h, 5, 0, h / 2), B('#8d8578', 5.2, .25, 5.2, 0, h + .1), B('#4a2f1d', .8, 1, .12, 0, .5, 2.52))
  for (let f = 0; f < floors; f++) {
    const y = f * H + .7
    if (glass) p.push(B('#27506e', 5.06, .7, 5.06, 0, y))
    else for (const o of [-1.4, 1.4]) p.push(B('#2c3e50', .9, .65, 5.06, o, y), B('#2c3e50', 5.06, .65, .9, 0, y, o))
    if (f && (kind === 'House' || kind === 'Apartment' || kind === 'home')) p.push(B('#eeeae0', 4.2, .12, .7, 0, f * H, 2.8), B('#555555', 4.2, .35, .06, 0, f * H + .25, 3.12))
  }
  if (kind === 'Shop' || (kind === 'home' && floors < 5)) p.push(B('#c2410c', 4.6, .15, 1, 0, 1.25, 2.9))
  if (kind === 'House') p.push(paint(new ConeGeometry(3.7, 1.4, 4).rotateY(Math.PI / 4).translate(0, h + .9, 0), '#a8432a'))
  else p.push(paint(new CylinderGeometry(.6, .6, .8, 8).translate(1.3, h + .65, -1.3), '#1f2937'))
  if (kind === 'Hospital') p.push(B('#d32f2f', 1.2, .35, .1, 0, h - .6, 2.58), B('#d32f2f', .35, 1.2, .1, 0, h - .6, 2.58))
  if (kind === 'Police station') p.push(B('#1e3a8a', 5.1, .4, 5.1, 0, h - .2))
  if (kind === 'School') p.push(B('#666666', .1, 2.5, .1, -2, h + 1.3, 2), B('#ff9933', 1, .6, .05, -1.45, h + 2.2, 2))
  if (kind === 'Factory' || kind === 'Power station') for (const x of [-1.6, 0]) p.push(paint(new CylinderGeometry(.35, .5, 3, 10).translate(x, h + 1.5, 0), '#b0b0b0'))
  return join(p)
}

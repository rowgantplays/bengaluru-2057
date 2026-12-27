import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Color, InstancedMesh, Object3D } from 'three'
import { DISTRICTS, ROADS, buildings, trees, parks, walks, lamps, type Item } from './city'

const o = new Object3D(), col = new Color()
export function Many({ items, children, onClick }: { items: Item[]; children: ReactNode; onClick?: (e: ThreeEvent<MouseEvent>) => void }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current!
    items.forEach((it, i) => {
      o.position.set(...it.p); o.scale.set(...it.s); o.rotation.set(0, 0, 0); o.updateMatrix()
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(it.c))
    })
    m.instanceMatrix.needsUpdate = true
    m.instanceColor!.needsUpdate = true
    m.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[undefined, undefined, items.length]} onClick={onClick}>{children}</instancedMesh>
}

// cars and pedestrians loop along the road grid
function Movers({ count, offset, speed, size, colors, paused }: { count: number; offset: number; speed: number; size: [number, number, number]; colors: string[]; paused: boolean }) {
  const ref = useRef<InstancedMesh>(null), t = useRef(0)
  useLayoutEffect(() => {
    for (let i = 0; i < count; i++) ref.current!.setColorAt(i, col.set(colors[i % colors.length]))
    ref.current!.instanceColor!.needsUpdate = true
  }, [count, colors])
  useFrame((_, dt) => {
    if (!paused) t.current += Math.min(dt, 0.1)
    for (let i = 0; i < count; i++) {
      const dir = i % 2 ? 1 : -1, eastWest = i % 4 < 2
      const lane = ROADS[(i * 7) % ROADS.length] + dir * offset
      const a = ((((i * 37.3 + dir * t.current * speed) % 200) + 200) % 200) - 100
      o.position.set(eastWest ? a : lane, size[1] / 2 + 0.15, eastWest ? lane : a)
      o.rotation.set(0, eastWest ? Math.PI / 2 : 0, 0); o.scale.set(...size); o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    }
    ref.current!.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}><boxGeometry /><meshLambertMaterial /></instancedMesh>
}

const roads: Item[] = ROADS.flatMap((v): Item[] => [
  { p: [0, 0.02, v], s: [204, 0.04, 4], c: '#45474d' },
  { p: [v, 0.03, 0], s: [4, 0.04, 204], c: '#45474d' },
])
const part = (y: number, s: [number, number, number], c: string, from = trees): Item[] =>
  from.map(([x, , z]) => ({ p: [x, y, z], s, c }))
const trunks = part(0.7, [0.3, 1.4, 0.3], '#6b4a32'), crowns = part(2.2, [1.2, 2, 1.2], '#3f7d3c')
const poles = part(1.6, [0.12, 3.2, 0.12], '#2f3338', lamps), bulbs = part(3.3, [0.5, 0.25, 0.5], '#ffd27a', lamps)
const CARS = ['#f4c20d', '#ffffff', '#c0392b', '#2e86c1'], PEOPLE = ['#7d3c98', '#d35400', '#117864']
const box = <><boxGeometry /><meshLambertMaterial /></>

export default function Scene({ paused }: { paused: boolean }) {
  return <>
    <color attach="background" args={['#bfd9e8']} />
    <hemisphereLight args={['#eaf4ff', '#6a5a45', 1.6]} />
    <directionalLight position={[60, 100, 30]} intensity={1.4} />
    <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[260, 260]} /><meshLambertMaterial color="#9c8a62" /></mesh>
    {[roads, walks, parks, buildings, trunks, poles].map((items, i) => <Many key={i} items={items}>{box}</Many>)}
    <Many items={crowns}><coneGeometry args={[1, 1, 6]} /><meshLambertMaterial /></Many>
    <Many items={bulbs}><boxGeometry /><meshBasicMaterial /></Many>
    <Movers count={50} offset={1} speed={9} size={[1.1, 0.9, 2.2]} colors={CARS} paused={paused} />
    <Movers count={90} offset={2.6} speed={1.4} size={[0.4, 1.1, 0.4]} colors={PEOPLE} paused={paused} />
    {DISTRICTS.map(d => <Html key={d.name} position={[d.x, 22, d.z]} center zIndexRange={[5, 0]}>
      <div className="pointer-events-none whitespace-nowrap rounded bg-emerald-950/85 px-2 py-1 text-xs font-semibold text-white">{d.name}</div>
    </Html>)}
  </>
}

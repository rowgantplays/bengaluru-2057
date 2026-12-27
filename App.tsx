import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { MapControls } from '@react-three/drei'
import Scene, { Many } from './Scene'
import Walker from './Walker'
import { TYPES, height, problem, type Built } from './build'
import { DISTRICTS, plots, type Item, type Plot } from './city'

const load = (): Built => { try { return JSON.parse(localStorage.getItem('blr-built') ?? '{}') } catch { return {} } }

export default function App() {
  const [street, setStreet] = useState(false)
  const [built, setBuilt] = useState<Built>(load)
  const [plot, setPlot] = useState<Plot | null>(null)
  const [type, setType] = useState(0)
  useEffect(() => { try { localStorage.setItem('blr-built', JSON.stringify(built)) } catch { /* storage unavailable */ } }, [built])
  const tiles = useMemo<Item[]>(() => plots.map(p => ({ p: [p.x, 0.22, p.z], s: [6, 0.08, 6], c: '#b5835a' })), [])
  const mine = plot ? built[plot.id] : undefined
  const error = plot ? problem(plot, type, built) : null
  const demolish = () => setBuilt(b => { const next = { ...b }; delete next[plot!.id]; return next })
  const controls = useRef<ComponentRef<typeof MapControls>>(null)
  const [paused, setPaused] = useState(false)
  const go = (x: number, z: number, d: number) => {
    const c = controls.current!
    c.target.set(x, 0, z); c.object.position.set(x + d * 0.6, d * 0.7, z + d); c.update()
  }
  const btn = 'rounded px-3 py-2 text-left text-sm hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-amber-300'
  return <div className="relative h-full">
    <Canvas dpr={[1, 1.5]} camera={{ position: [100, 120, 160], fov: 45, far: 900 }}>
      <Scene paused={paused} />
      <Many items={tiles} onClick={e => { e.stopPropagation(); if (!street && e.delta < 5) setPlot(plots[e.instanceId!]) }}><boxGeometry /><meshLambertMaterial /></Many>
      {Object.entries(built).map(([id, b]) => {
        const [x, z] = id.split(',').map(Number), h = height(b.type, b.level)
        return <mesh key={id} position={[x, 0.26 + h / 2, z]} onClick={e => { e.stopPropagation(); if (!street && e.delta < 5) setPlot(plots.find(p => p.id === id)!) }}>
          <boxGeometry args={[5.5, h, 5.5]} /><meshLambertMaterial color={TYPES[b.type].color} />
        </mesh>
      })}
      {!street && plot && <mesh position={[plot.x, 0.3 + (mine ? 0 : TYPES[type].h / 2), plot.z]} raycast={() => null}>
        <boxGeometry args={[6.4, mine ? 0.15 : TYPES[type].h, 6.4]} />
        <meshBasicMaterial color={mine ? '#ffd60a' : error ? '#e63946' : '#52ff8f'} transparent opacity={0.45} depthWrite={false} />
      </mesh>}
      {street ? <Walker built={built} /> : <MapControls ref={controls} maxPolarAngle={1.3} minDistance={20} maxDistance={350} />}
    </Canvas>
    <nav className="absolute left-3 top-3 z-10 flex flex-col rounded-lg bg-emerald-950/90 p-2 text-white">
      <h1 className="px-3 py-2 text-base font-bold">Bengaluru 2027</h1>
      <button className={btn + ' bg-amber-500 text-black hover:bg-amber-400'} onClick={e => { e.currentTarget.blur(); setStreet(!street) }}>{street ? 'Aerial view' : 'Street view'}</button>
      {!street && DISTRICTS.map(d => <button key={d.name} className={btn} onClick={() => go(d.x, d.z, 60)}>{d.name}</button>)}
      {!street && <button className={btn} onClick={() => go(0, 0, 170)}>Whole city</button>}
      <button className={btn} onClick={() => setPaused(!paused)}>{paused ? 'Resume traffic' : 'Pause traffic'}</button>
    </nav>
    <p className="absolute bottom-3 right-3 rounded bg-white/90 px-3 py-1 text-xs">{street ? 'Click to look around, WASD to walk, Esc to free the mouse' : 'Click a brown plot to build. Drag to pan, right-drag to rotate, scroll to zoom'}</p>
    {!street && plot && <aside className="absolute right-3 top-3 z-10 w-64 rounded-lg bg-white p-3 text-sm shadow-lg">
      <h2 className="font-bold">Plot in {plot.district}</h2>
      {mine ? <>
        <p className="my-2">{TYPES[mine.type].name}, level {mine.level}. Capacity {TYPES[mine.type].capacity * mine.level}, upkeep ₹{TYPES[mine.type].upkeep * mine.level} lakh a year.</p>
        {TYPES[mine.type].h >= 1 && mine.level < 3 && <button className={btn + ' w-full bg-emerald-900 text-white'} onClick={() => setBuilt({ ...built, [plot.id]: { ...mine, level: mine.level + 1 } })}>Upgrade</button>}
        <button className={btn + ' mt-1 w-full bg-red-800 text-white hover:bg-red-700'} onClick={demolish}>Demolish</button>
      </> : <>
        <select aria-label="Building type" className="my-2 w-full rounded border p-1" value={type} onChange={e => setType(Number(e.target.value))}>
          {TYPES.map((t, i) => <option key={t.name} value={i}>{t.name}</option>)}
        </select>
        <p>{TYPES[type].purpose}. Cost ₹{TYPES[type].cost} lakh, capacity {TYPES[type].capacity}, upkeep ₹{TYPES[type].upkeep} lakh a year.</p>
        {error && <p className="mt-1 text-red-700">{error}</p>}
        <button disabled={!!error} className={btn + ' mt-2 w-full bg-emerald-900 text-white disabled:opacity-40'} onClick={() => setBuilt({ ...built, [plot.id]: { type, level: 1 } })}>Build</button>
      </>}
      <button className="mt-2 underline" onClick={() => setPlot(null)}>Close</button>
    </aside>}
  </div>
}

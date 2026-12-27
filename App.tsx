import { useRef, useState, type ComponentRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { MapControls } from '@react-three/drei'
import Scene from './Scene'
import { DISTRICTS } from './city'

export default function App() {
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
      <MapControls ref={controls} maxPolarAngle={1.3} minDistance={20} maxDistance={350} />
    </Canvas>
    <nav className="absolute left-3 top-3 z-10 flex flex-col rounded-lg bg-emerald-950/90 p-2 text-white">
      <h1 className="px-3 py-2 text-base font-bold">Bengaluru 2027</h1>
      {DISTRICTS.map(d => <button key={d.name} className={btn} onClick={() => go(d.x, d.z, 60)}>{d.name}</button>)}
      <button className={btn} onClick={() => go(0, 0, 170)}>Whole city</button>
      <button className={btn} onClick={() => setPaused(!paused)}>{paused ? 'Resume traffic' : 'Pause traffic'}</button>
    </nav>
    <p className="absolute bottom-3 right-3 rounded bg-white/90 px-3 py-1 text-xs">Drag to pan, right-drag to rotate, scroll to zoom</p>
  </div>
}

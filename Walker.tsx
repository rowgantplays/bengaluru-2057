import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import { Vector3 } from 'three'
import { blocked, type Built } from './build'

const dir = new Vector3()
export default function Walker({ built }: { built: Built }) {
  const camera = useThree(s => s.camera), keys = useRef(new Set<string>())
  useEffect(() => {
    camera.position.set(0, 1.7, 0); camera.lookAt(0, 1.7, -10)
    const down = (e: KeyboardEvent) => keys.current.add(e.code), up = (e: KeyboardEvent) => keys.current.delete(e.code)
    const clear = () => keys.current.clear()
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clear)
    return () => {
      removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear)
      document.exitPointerLock()
      camera.position.set(100, 120, 160); camera.lookAt(0, 0, 0)
    }
  }, [camera])
  useFrame((_, dt) => {
    const k = keys.current
    const f = Number(k.has('KeyW')) - Number(k.has('KeyS')), r = Number(k.has('KeyD')) - Number(k.has('KeyA'))
    if (!f && !r) return
    camera.getWorldDirection(dir); dir.y = 0; dir.normalize()
    const step = (8 * Math.min(dt, 0.05)) / Math.hypot(f, r), p = camera.position
    const dx = (dir.x * f - dir.z * r) * step, dz = (dir.z * f + dir.x * r) * step
    // test each axis separately so you slide along walls
    if (!blocked(p.x + dx, p.z, built)) p.x += dx
    if (!blocked(p.x, p.z + dz, built)) p.z += dz
  })
  return <PointerLockControls selector="canvas" />
}

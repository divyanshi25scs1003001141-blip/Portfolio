import { lazy, Suspense } from 'react'
// Loads the 3D code after the page, and only if the device supports WebGL
const NetworkScene = lazy(() => import('./NetworkScene.jsx'))
const supported = !!document.createElement('canvas').getContext('webgl2')

export default function Background() {
  return supported ? <Suspense fallback={null}><NetworkScene /></Suspense> : null
}

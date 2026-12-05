import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Point } from '../engine/types'

export function ThreeStation({position, moving}: {position:Point; moving:boolean}) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<THREE.Sprite | undefined>(undefined)
  const target = useRef<THREE.Vector3 | undefined>(undefined)
  const [supported, setSupported] = useState(true)
  useEffect(() => {
    if (!host.current) return
    const root = host.current
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#091015')
    const camera = new THREE.OrthographicCamera(-8.8,8.8,4.4,-4.4,.1,100)
    camera.position.set(7.2,6.4,-20); camera.lookAt(0,1.35,0.8)
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({antialias:true, alpha:false}) }
    catch { setSupported(false); return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)); renderer.setSize(640,320,false); root.appendChild(renderer.domElement)
    scene.add(new THREE.HemisphereLight('#d7c2a2','#15242b',2.2))
    const lamp = new THREE.PointLight('#ffd28c',18,18); lamp.position.set(2.35,.65,4.5); scene.add(lamp)
    const loader = new GLTFLoader(); let alive = true
    loader.load('/assets/3d/ep01/chungsan-station.glb', gltf => {
      if (!alive) return
      gltf.scene.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return
        const name = object.material && 'name' in object.material ? String(object.material.name) : ''
        const color = name.includes('tile') ? '#302735' : name.includes('wood') ? '#70452b' : name.includes('window') ? '#ffb95e' : name.includes('iron') ? '#26323a' : name.includes('grass') ? '#1b3d2a' : '#a86d4d'
        object.material = new THREE.MeshBasicMaterial({color, side:THREE.DoubleSide})
      })
      scene.add(gltf.scene)
    })
    const texture = new THREE.TextureLoader().load('/assets/characters/ep01-modern/bonggu.png')
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:true}))
    sprite.scale.set(1.45,2.18,1); scene.add(sprite); player.current = sprite
    target.current = new THREE.Vector3()
    const animate = () => { if (!alive) return; requestAnimationFrame(animate); if (player.current && target.current) player.current.position.lerp(target.current,.18); renderer.render(scene,camera) }
    animate()
    return () => { alive=false; renderer.dispose(); root.replaceChildren() }
  }, [])
  useEffect(() => {
    if (!target.current) return
    target.current.set((position[0]-320)/45,1.1,(270-position[1])/18)
    if (player.current) player.current.material.opacity = moving ? .92 : 1
  }, [position,moving])
  return <div className="three-station" ref={host} aria-hidden="true">
    {!supported && <img src="/assets/backgrounds/ep01/clay/station-clay.png" alt="" />}
  </div>
}

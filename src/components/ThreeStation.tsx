import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Point } from '../engine/types'

function clayMaterial(color:string) {
  return new THREE.MeshStandardMaterial({color, roughness:.92, metalness:0})
}
function makeCharacter(kind:'bonggu'|'master') {
  const group = new THREE.Group()
  const skin = clayMaterial('#d28f68'), shirt = clayMaterial(kind === 'master' ? '#26324a' : '#8b5434')
  const dark = clayMaterial('#171b25'), hair = clayMaterial('#342b2a'), bag = clayMaterial('#806043'), eye = clayMaterial('#17131a'), trim = clayMaterial('#d39b58')
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.28,.68,5,10), shirt); torso.position.y=.88; group.add(torso)
  const head = new THREE.Mesh(new THREE.SphereGeometry(.34,12,8), skin); head.position.y=1.72; group.add(head)
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.35,12,6,0,Math.PI*2,0,Math.PI*.48), kind === 'master' ? dark : hair); hairCap.position.y=1.9; group.add(hairCap)
  for (const x of [-.1,.1]) {
    const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(.045,8,6), eye); eyeMesh.position.set(x,1.76,-.315); group.add(eyeMesh)
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.12,.035,.035), eye); mouth.position.set(0,1.62,-.32); group.add(mouth)
  for (const x of [-.13,.13]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.09,.44,4,8), dark); leg.position.set(x,.35,0); group.add(leg)
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.075,.46,4,8), shirt); arm.rotation.z=x < 0 ? -.2 : .2; arm.position.set(x*2,.98,0); group.add(arm)
  }
  if (kind === 'master') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.06,12), dark); brim.position.y=2.03; group.add(brim)
    const badge = new THREE.Mesh(new THREE.BoxGeometry(.08,.12,.025), trim); badge.position.set(0,1.05,-.31); group.add(badge)
  } else {
    const satchel = new THREE.Mesh(new THREE.BoxGeometry(.24,.38,.12), bag); satchel.position.set(-.28,.78,.12); satchel.rotation.z=-.2; group.add(satchel)
    const strap = new THREE.Mesh(new THREE.BoxGeometry(.055,.85,.035), trim); strap.position.set(-.18,1.08,-.29); strap.rotation.z=-.28; group.add(strap)
  }
  group.scale.setScalar(.88)
  return group
}

export function ThreeStation({position, moving, facing}: {position:Point; moving:boolean; facing:1|-1}) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<THREE.Group | undefined>(undefined)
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
    const playerModel = makeCharacter('bonggu'); scene.add(playerModel); player.current = playerModel
    const masterModel = makeCharacter('master'); masterModel.position.set((400-320)/45,1.1,.35); masterModel.scale.setScalar(.9); scene.add(masterModel)
    target.current = new THREE.Vector3()
    const animate = (time=0) => {
      if (!alive) return
      requestAnimationFrame(animate)
      if (player.current && target.current) {
        player.current.position.lerp(target.current,.18)
        player.current.position.y = 1.1 + (moving ? Math.sin(time*.018)*.045 : 0)
        player.current.rotation.y = facing === 1 ? .12 : -.12
      }
      renderer.render(scene,camera)
    }
    animate()
    return () => { alive=false; renderer.dispose(); root.replaceChildren() }
  }, [])
  useEffect(() => {
    if (!target.current) return
    target.current.set((position[0]-320)/45,1.1,(270-position[1])/18)
    if (player.current) player.current.rotation.z = moving ? .035 : 0
  }, [position,moving])
  return <div className="three-station" ref={host} aria-hidden="true">
    {!supported && <img src="/assets/backgrounds/ep01/clay/station-clay.png" alt="" />}
  </div>
}

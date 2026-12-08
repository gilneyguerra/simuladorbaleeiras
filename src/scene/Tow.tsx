import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Box, Cyl } from './util'
import { DECK_B } from '../sim/nav'
import { PLT, T, TOW, muzzle, tug, tugAt } from '../sim/tow'
import { A } from '../sim/anchor'
import { M } from '../sim/state'
import { WATER_Y } from '../sim/dims'
import { ZOD, ZodiacStar } from './Ship'

// Cabo de reboque de emergencia e lavagem da amarra no escovem. Formas pelas fotos e pela gravacao de
// Gilney (06 e 07/12/2026), simplificadas; posicoes PROVISORIAS. Ver sim/tow.ts e sim/anchor.ts.
const B = DECK_B, DARK = '#3b4a5e', WIRE = '#4d5157', FL = '#2f3d50', MOT = '#56667c', GALV = '#c3c7cb'
const [WX, WZ] = TOW.winch, [VX, VZ] = TOW.valve, [BX, BZ] = TOW.bollard, [LX, LZ] = TOW.lead
const DY = 0.85, HB = TOW.hy, [PX, PY, PZ] = TOW.pivot, R0 = 0.6, R1 = 0.32, NSEG = 40, HANG = 0.6
const [SX, SZ] = PLT.stand, [KX, KZ] = PLT.coil, NLN = 28, ROPE = '#ece7d6', LINE = '#ff7a1a'
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u) }
const tmp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0)
/** Estica um cilindro de altura 1 entre dois pontos (referencial local; lookAt nao serve dentro do grupo espelhado). */
function span(m: THREE.Object3D, a: [number, number, number], b: [number, number, number], len = true) {
  tmp.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = tmp.length() || 0.001
  if (len) { m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, L, 1) }
  m.quaternion.setFromUnitVectors(UP, tmp.divideScalar(L))
}

export function Tow() {
  const drum = useRef<THREE.Group>(null!), bulk = useRef<THREE.Mesh>(null!), lever = useRef<THREE.Group>(null!), wheel = useRef<THREE.Group>(null!)
  const hose = useRef<THREE.Mesh>(null!), hose2 = useRef<THREE.Mesh>(null!), w1 = useRef<THREE.Mesh>(null!), w2 = useRef<THREE.Mesh>(null!), sock = useRef<THREE.Group>(null!), stop = useRef<THREE.Group>(null!)
  const out = useRef<THREE.InstancedMesh>(null!), boat = useRef<THREE.Group>(null!), pear = useRef<THREE.Group>(null!)
  const msg = useRef<THREE.InstancedMesh>(null!), lin = useRef<THREE.InstancedMesh>(null!), proj = useRef<THREE.Group>(null!), rest = useRef<THREE.Group>(null!), knot = useRef<THREE.Group>(null!), crew = useRef<THREE.Group>(null!)
  const qa = useMemo(() => new THREE.Vector3(), []), qb = useMemo(() => new THREE.Vector3(), []), qc = useMemo(() => new THREE.Vector3(), [])
  const o = useMemo(() => new THREE.Object3D(), []), pa = useMemo(() => new THREE.Vector3(), []), pb = useMemo(() => new THREE.Vector3(), []), d = useMemo(() => new THREE.Vector3(), [])
  // cabo acomodado no tambor: perfil ondulado (uma volta ao lado da outra), torneado em uma so malha
  const coil = useMemo(() => { const pts: THREE.Vector2[] = [], n = 14
    for (let i = 0; i <= n * 6; i++) { const u = i / (n * 6); pts.push(new THREE.Vector2(R0 - 0.024 + 0.024 * Math.abs(Math.sin(u * n * Math.PI)), -0.31 + 0.62 * u)) }
    return new THREE.LatheGeometry(pts, 40) }, [])
  useFrame((_, dt) => {
    const k = T.out / TOW.len, r = R0 - (R0 - R1) * k, [nx, nz] = TOW.n
    drum.current.rotation.z = -T.out / 0.45; bulk.current.scale.set(r / R0, 1, r / R0)
    lever.current.rotation.z += (-T.lever * 0.5 - lever.current.rotation.z) * Math.min(1, dt * 10)
    wheel.current.rotation.y = -T.valve * Math.PI * 3      // abrir = anti-horario visto de cima (a cena e espelhada em z: giro local negativo)
    span(hose.current, [PX, PY - 0.06, PZ - 0.14], [PX + 0.15, B + 0.05, PZ - 0.55]); span(hose2.current, [PX + 0.15, B + 0.05, PZ - 0.55], T.hose ? [VX - 0.16, B + 0.42, VZ] : [VX - 0.45, B + 0.05, VZ + 0.3])
    const a: [number, number, number] = [WX + 0.12, B + DY + r - 0.02, WZ], b: [number, number, number] = [BX, B + HB, BZ], c: [number, number, number] = [LX, B + HB, LZ]
    span(w1.current, a, b); span(w2.current, b, c)
    // batente: aparece saindo do tambor no fim do cabo e corre ate topar no cabeco
    const s = (T.out - (TOW.len - 2.4)) / 2.4; stop.current.visible = s > 0
    if (s > 0) { const k2 = Math.min(1, s), L = Math.hypot(b[0] - a[0], b[2] - a[2]), q = 1 - 0.52 / L
      stop.current.position.set(a[0] + (b[0] - a[0]) * q * k2, a[1] + (b[1] - a[1]) * q * k2, a[2] + (b[2] - a[2]) * q * k2); span(stop.current, a, b, false) }
    // por fora do costado: pendurado ate perto da agua; com o AHTS, do costado a popa dele, com catenaria
    const g = tug(), len = T.out + HANG, x0 = LX + nx * 0.2, z0 = LZ + nz * 0.2, y0 = B + HB
    const y1 = WATER_Y + ZOD.deck + 0.5, sag = Math.max(0, Math.min(30, (g.D - 10) * 0.24)) * (1 - 0.7 * g.pull)
    const pt = (u: number, v: THREE.Vector3) => {
      const hx = x0 + nx * 0.25, hz = z0 + nz * 0.25, hy = y0 - len * u                                   // pendurado
      if (g.c <= 0) return v.set(hx, hy, hz)
      const cx = x0 + nx * g.D * u, cz = z0 + nz * g.D * u, cy = y0 + (y1 - y0) * u - sag * 4 * u * (1 - u)   // ate o AHTS
      return v.set(hx + (cx - hx) * g.c, hy + (cy - hy) * g.c, hz + (cz - hz) * g.c)
    }
    const wide = T.view === 3 ? 5 : 1        // no corte de longe o cabo e engrossado para aparecer
    for (let i = 0; i < NSEG; i++) { pt(i / NSEG, pa); pt((i + 1) / NSEG, pb); d.subVectors(pb, pa); const L = d.length() || 0.001
      o.position.copy(pa).addScaledVector(d, 0.5); o.scale.set(wide, L, wide); o.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); o.updateMatrix(); out.current.setMatrixAt(i, o.matrix) }
    out.current.instanceMatrix.needsUpdate = true
    // soquete na ponta do nosso cabo: na ponta pendurada ou, com o AHTS, no ponto do cabo onde ficou a emenda
    const chord = Math.hypot(g.D, y0 - y1) + sag * 0.8, us = g.c > 0 ? 1 - (1 - Math.min(1, len / Math.max(len, chord))) * g.c : 1
    pt(us, pa); pt(Math.max(0, us - 0.02), pb); d.subVectors(pa, pb).normalize()
    sock.current.position.copy(pa); sock.current.quaternion.setFromUnitVectors(DOWN, d)
    pear.current.visible = g.c > 0.95
    // AHTS: popa voltada para o navio
    boat.current.visible = g.on
    const [bx, bz] = tugAt(g.D)
    if (g.on) { boat.current.position.set(bx, WATER_Y + 0.12 * Math.sin(M.time * 0.9), bz); boat.current.rotation.set(0.01 * Math.sin(M.time * 0.7), Math.atan2(-nz, nx), 0) }
    // ---- mensageiro, retinida e projetil ----
    // linha generica: n trechos de `a` ate `b`, com flecha `sg` para baixo, sem passar do nivel `chao`
    const draw = (im: THREE.InstancedMesh, k0: number, n: number, a: THREE.Vector3, b: THREE.Vector3, sg: number, w: number, chao = -1e9) => {
      for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n
        pa.lerpVectors(a, b, u0); pa.y = Math.max(chao, pa.y - sg * 4 * u0 * (1 - u0)); pb.lerpVectors(a, b, u1); pb.y = Math.max(chao, pb.y - sg * 4 * u1 * (1 - u1))
        d.subVectors(pb, pa); const L = d.length() || 0.001; o.position.copy(pa).addScaledVector(d, 0.5); o.scale.set(w, L, w); o.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); o.updateMatrix(); im.setMatrixAt(k0 + i, o.matrix) } }
    const hide = (im: THREE.InstancedMesh, k0: number, n: number) => { o.scale.setScalar(0.0001); o.position.set(0, -500, 0); o.updateMatrix(); for (let i = 0; i < n; i++) im.setMatrixAt(k0 + i, o.matrix) }
    const far = T.view === 3 ? 4 : 1, pj = T.pj, H = NLN / 2
    const coil: [number, number, number] = [KX, B + 0.32, KZ], rail = qc.set(LX - nx * 0.05 + nz * 1.0, B + 1.25, LZ - nz * 0.05 - nx * 1.0)       // borda-falsa, entre a buzina e a plataforma
    const land = qb.set(bx + nx * pj.lx - nz * pj.lz, PLT.deckY + 0.15, bz + nz * pj.lx + nx * pj.lz)
    knot.current.visible = T.tie && g.haul < 0.45
    // mensageiro: da aducha no conves, pela buzina, ate o soquete; depois do acerto, vai para o AHTS
    if (g.c >= 0.6) hide(msg.current, 0, NLN)
    else if (g.haul > 0.45) { const k = sm((g.haul - 0.6) / 0.4); qa.copy(rail).lerp(sock.current.position, k); draw(msg.current, 0, NLN, qa, land, 2 + 6 * (1 - g.haul), far, WATER_Y + 0.05) }
    else { qa.set(...coil); pb.set(LX - nx * 0.1, B + HB + 0.05, LZ - nz * 0.1); const fair = pb.clone(); draw(msg.current, 0, H, qa, fair, 0.25, 1, B + 0.03); draw(msg.current, H, H, fair, sock.current.position, 0.15, 1) }
    // retinida: do no no mensageiro ate a caixa da linha; da caixa ao projetil; depois do acerto, da borda ao AHTS
    const box: [number, number, number] = [SX - nx * 0.15 - nz * 0.75, B + 0.2, SZ - nz * 0.15 + nx * 0.75]
    if (!T.tie || g.haul > 0.45) hide(lin.current, 0, NLN * 2)
    else {
      qa.set(coil[0], coil[1] + 0.1, coil[2]); pa.set(...box); const pbx = pa.clone(); draw(lin.current, 0, 6, qa, pbx, 0.12, 1, B + 0.02)
      if (pj.on && pj.land === 'deck') { draw(lin.current, 6, NLN - 6, qa, rail, 0.1, 1, B + 0.02); draw(lin.current, NLN, NLN, rail, land, 5 * (1 - g.haul) + 1.5, far, WATER_Y + 0.05) }
      else if (pj.on) { qa.set(pj.x, pj.y, pj.z); draw(lin.current, 6, NLN - 6, pbx, rail, 0.05, 1); draw(lin.current, NLN, NLN, rail, qa, Math.min(4, pj.far * 0.03), 1, WATER_Y + 0.02) }
      else if (T.plt && T.loaded) { const m = muzzle(); qa.set(m.p[0] - m.d[0] * 0.25, m.p[1] - m.d[1] * 0.25 - 0.03, m.p[2] - m.d[2] * 0.25); draw(lin.current, 6, NLN - 6, pbx, qa, 0.5, 1, B + 0.02); hide(lin.current, NLN, NLN) }
      else { qa.set(SX, B + 0.55, SZ); draw(lin.current, 6, NLN - 6, pbx, qa, 0.1, 1, B + 0.02); hide(lin.current, NLN, NLN) }
    }
    msg.current.instanceMatrix.needsUpdate = true; lin.current.instanceMatrix.needsUpdate = true
    // projetil: em voo acompanha a velocidade; no conves do AHTS fica deitado, ate os marinheiros o recolherem
    proj.current.visible = pj.on && g.haul < 0.3
    if (proj.current.visible) { if (pj.land === 'deck') { proj.current.position.copy(land); proj.current.quaternion.setFromUnitVectors(UP, tmp.set(nx, 0.05, nz).normalize()) }
      else { proj.current.position.set(pj.x, pj.y, pj.z); const v = Math.hypot(pj.vx, pj.vy, pj.vz); if (v > 0.1) proj.current.quaternion.setFromUnitVectors(UP, tmp.set(pj.vx / v, pj.vy / v, pj.vz / v)) } }
    rest.current.visible = !T.plt
    crew.current.visible = g.on && T.tHit >= 0 && g.c < 1
  })
  return (
    <group>
      {/* guincho pneumatico: cavalete, tambor de flanges vazados com o cabo acomodado, redutor e motor de ar do lado de fora */}
      {[-0.42, 0.42].map(z => <group key={z}><Box s={[1.5, 0.08, 0.1]} p={[WX, B + 0.05, WZ + z]} c={DARK} /><Box s={[0.1, DY, 0.07]} p={[WX - 0.38, B + DY / 2, WZ + z]} r={[0, 0, -0.4]} c={DARK} /><Box s={[0.1, DY, 0.07]} p={[WX + 0.38, B + DY / 2, WZ + z]} r={[0, 0, 0.4]} c={DARK} /></group>)}
      <group ref={drum} userData={{ dyn: true }} position={[WX, B + DY, WZ]}>
        {[-0.34, 0.34].map(z => (
          <group key={z} position={[0, 0, z]}>
            <mesh><torusGeometry args={[0.64, 0.035, 8, 36]} /><meshStandardMaterial color={FL} roughness={0.7} /></mesh>
            {[0, 1, 2].map(i => <Box key={i} s={[1.28, 0.07, 0.03]} p={[0, 0, 0]} r={[0, 0, (i * Math.PI) / 3]} c={FL} />)}
            <Cyl r={0.13} h={0.05} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#e0b020" seg={14} />
          </group>
        ))}
        <Cyl r={R1 - 0.03} h={0.66} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c={FL} seg={18} />
        <mesh ref={bulk} rotation={[Math.PI / 2, 0, 0]} geometry={coil}><meshStandardMaterial color="#6a6e73" roughness={0.6} metalness={0.35} side={THREE.DoubleSide} /></mesh>
      </group>
      <Cyl r={0.22} h={0.3} p={[WX, B + DY, WZ - 0.57]} rot={[Math.PI / 2, 0, 0]} c={MOT} seg={16} />
      <Box s={[0.34, 0.34, 0.42]} p={[WX, B + DY, WZ - 0.9]} c={MOT} />
      {/* bloco de comando sobre o motor, na ponta do eixo do guincho, com a manete e a entrada da mangueira de ar */}
      <Box s={[0.18, 0.1, 0.2]} p={[PX, PY - 0.05, PZ]} c="#3a4350" />
      <group ref={lever} userData={{ dyn: true }} position={[PX, PY, PZ]}>
        <Cyl r={0.016} h={0.28} p={[0, 0.14, 0]} c="#c9ccd0" seg={8} />
        <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.04, 14, 10]} /><meshStandardMaterial color="#c8281e" roughness={0.5} /></mesh>
      </group>
      {[hose, hose2].map((r, i) => <mesh key={i} ref={r} userData={{ dyn: true }}><cylinderGeometry args={[0.03, 0.03, 1, 8]} /><meshStandardMaterial color="#15181c" roughness={0.7} /></mesh>)}
      {/* valvula branca de ar comprimido no piso, com a conexao da mangueira */}
      <Cyl r={0.16} h={0.03} p={[VX, B + 0.015, VZ]} c="#f1f0ea" seg={16} />
      <Cyl r={0.035} h={0.5} p={[VX, B + 0.25, VZ]} c="#f1f0ea" seg={10} />
      <Cyl r={0.045} h={0.14} p={[VX - 0.09, B + 0.42, VZ]} rot={[0, 0, Math.PI / 2]} c="#c98a3a" seg={10} />
      <group ref={wheel} userData={{ dyn: true }} position={[VX, B + 0.53, VZ]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.09, 0.014, 8, 18]} /><meshStandardMaterial color="#2a2d30" /></mesh>
        <Box s={[0.18, 0.015, 0.02]} p={[0, 0, 0]} c="#2a2d30" />
        <mesh position={[0.09, 0.016, 0]}><sphereGeometry args={[0.017, 8, 6]} /><meshStandardMaterial color="#f2c20a" /></mesh>
      </group>
      {/* cabeco: o cabo passa por um furo redondo, com pouca folga; e nele que o batente bate */}
      <Cyl r={0.3} h={1.25} p={[BX, B + 0.625, BZ]} c="#5d6876" seg={24} />
      <Cyl r={0.36} h={0.07} p={[BX, B + 1.28, BZ]} c="#5d6876" seg={24} />
      <Cyl r={0.4} h={0.05} p={[BX, B + 0.025, BZ]} c="#5d6876" seg={24} />
      <Cyl r={0.09} h={1.1} p={[BX, B + 1.05, BZ]} rot={[Math.PI / 2, 0, 0]} c="#5d6876" seg={12} />
      {[-1, 1].map(sx => (
        <group key={sx} position={[BX + sx * 0.295, B + HB, BZ]} rotation={[0, Math.PI / 2, 0]}>
          <mesh><torusGeometry args={[0.07, 0.018, 8, 18]} /><meshStandardMaterial color="#8a939e" roughness={0.6} /></mesh>
          <mesh position={[0, 0, sx * 0.004]}><circleGeometry args={[0.062, 16]} /><meshBasicMaterial color="#0e1318" side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {/* buzina na borda-falsa */}
      <group position={[LX, B + HB, LZ]} rotation={[0, Math.atan2(TOW.n[0], TOW.n[1]), 0]}>
        {[0.1, -0.1].map(z => <mesh key={z} position={[0, 0, z]} scale={[1.5, 1, 1]}><torusGeometry args={[0.27, 0.09, 10, 24]} /><meshStandardMaterial color="#e9e7e1" /></mesh>)}
        <mesh scale={[1.5, 1, 1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.27, 0.27, 0.22, 20]} /><meshBasicMaterial color="#0e1318" /></mesh>
      </group>
      {/* cabo de aco: do tambor ao cabeco, do cabeco a buzina e por fora do costado */}
      {[w1, w2].map((r, i) => <mesh key={i} ref={r} userData={{ dyn: true }}><cylinderGeometry args={[0.04, 0.04, 1, 8]} /><meshStandardMaterial color={WIRE} roughness={0.7} /></mesh>)}
      <instancedMesh ref={out} args={[undefined, undefined, NSEG]} frustumCulled={false}><cylinderGeometry args={[0.045, 0.045, 1, 6]} /><meshStandardMaterial color={WIRE} roughness={0.7} /></instancedMesh>
      {/* soquete aberto na ponta do cabo (foto de Gilney): cone, duas orelhas e pino */}
      <group ref={sock} userData={{ dyn: true }} scale={1.5}>
        <mesh position={[0, -0.13, 0]}><cylinderGeometry args={[0.04, 0.085, 0.26, 14]} /><meshStandardMaterial color={GALV} roughness={0.45} metalness={0.5} /></mesh>
        {[-0.06, 0.06].map(x => <mesh key={x} position={[x, -0.38, 0]}><boxGeometry args={[0.03, 0.28, 0.11]} /><meshStandardMaterial color={GALV} roughness={0.45} metalness={0.5} /></mesh>)}
        <mesh position={[0, -0.45, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.032, 0.032, 0.2, 10]} /><meshStandardMaterial color="#9a9ea3" roughness={0.4} metalness={0.6} /></mesh>
        {/* elo tipo pera e soquete do cabo do AHTS, depois da conexao */}
        <group ref={pear} visible={false}>
          <mesh position={[0, -0.6, 0]} scale={[0.8, 1.4, 1]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.1, 0.028, 8, 16]} /><meshStandardMaterial color="#e0b020" roughness={0.5} /></mesh>
          <mesh position={[0, -0.86, 0]}><cylinderGeometry args={[0.085, 0.04, 0.26, 14]} /><meshStandardMaterial color={GALV} roughness={0.45} metalness={0.5} /></mesh>
        </group>
      </group>
      <group ref={stop} userData={{ dyn: true }} visible={false}><mesh><cylinderGeometry args={[0.17, 0.17, 0.4, 16]} /><meshStandardMaterial color="#b3261e" /></mesh></group>
      {/* AHTS (ilustracao): casco, casario a vante, conves de popa livre, rolo de popa e guincho de reboque */}
      <group ref={boat} userData={{ dyn: true }} visible={false}>
        <ZodiacStar />
        {/* marinheiros do AHTS que assumem a retinida (ilustracao) */}
        <group ref={crew} visible={false}>
          {[[6, -1.2], [7.4, 0.9], [9, -0.3]].map(([x, z], k) => <group key={k} position={[x, ZOD.deck + 0.12, z]}>
            <Cyl r={0.2} h={0.85} p={[0, 0.42, 0]} c="#2d4f8f" seg={8} /><Cyl r={0.23} h={0.62} p={[0, 1.15, 0]} c="#e2541c" seg={8} />
            <mesh position={[0, 1.62, 0]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color="#c9966b" /></mesh>
            <mesh position={[0, 1.74, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.18, 10, 8]} /><meshStandardMaterial color="#f2f2ee" /></mesh>
          </group>)}
        </group>
      </group>
      {/* ---- lanca-retinida: plataforma junto a borda, estojo, caixa da linha e o aparelho no suporte ---- */}
      <group position={[SX, B, SZ]} rotation={[0, Math.atan2(TOW.n[0], TOW.n[1]), 0]}>
        <Box s={[1.1, 0.06, 0.95]} p={[0, PLT.lift - 0.03, 0]} c="#6f7780" />
        {[-0.5, 0.5].map(x => <Box key={x} s={[0.06, PLT.lift - 0.06, 0.9]} p={[x, (PLT.lift - 0.06) / 2, 0]} c="#e0b020" />)}
        <Box s={[1.1, 0.05, 0.06]} p={[0, PLT.lift, -0.45]} c="#e0b020" /><Box s={[1.1, 0.05, 0.06]} p={[0, PLT.lift, 0.45]} c="#e0b020" />
        {/* caixa da retinida de 3,2 mm (150 m) e estojo preto do aparelho */}
        <Box s={[0.34, 0.34, 0.3]} p={[-0.75, 0.17, -0.15]} c="#e8641a" /><Cyl r={0.05} h={0.02} p={[-0.75, 0.35, -0.15]} c="#1a1c1e" seg={10} />
        <Cyl r={0.1} h={0.95} p={[-0.78, 0.1, 0.75]} rot={[Math.PI / 2, 0, 0]} c="#15181c" seg={14} /><Box s={[0.03, 0.03, 0.34]} p={[-0.78, 0.27, 0.75]} c="#15181c" />{[-0.16, 0.16].map(z => <Box key={z} s={[0.03, 0.09, 0.03]} p={[-0.78, 0.23, 0.75 + z]} c="#15181c" />)}
        <group ref={rest} userData={{ dyn: true }} position={[0, PLT.lift + 0.22, 0.05]} rotation={[0, 0, 0]}>
          <Box s={[0.05, 0.2, 0.05]} p={[-0.25, -0.1, 0]} c="#8a939e" /><Box s={[0.05, 0.2, 0.05]} p={[0.3, -0.1, 0]} c="#8a939e" />
          <Cyl r={0.05} h={0.4} p={[-0.3, 0.05, 0]} rot={[0, 0, Math.PI / 2]} c="#1e6fd8" seg={14} />
          <mesh position={[-0.5, 0.05, 0]} scale={[0.7, 1, 1]}><sphereGeometry args={[0.05, 12, 8]} /><meshStandardMaterial color="#1e6fd8" /></mesh>
          <Cyl r={0.048} h={0.2} p={[0, 0.05, 0]} rot={[0, 0, Math.PI / 2]} c="#d0402a" seg={14} />
          <Cyl r={0.031} h={0.11} p={[0.155, 0.05, 0]} rot={[0, 0, Math.PI / 2]} c="#c8321e" seg={12} />
          <Cyl r={0.025} h={0.4} p={[0.41, 0.05, 0]} rot={[0, 0, Math.PI / 2]} c="#c8321e" seg={10} />
          <Cyl r={0.03} h={0.17} p={[0.735, 0.05, 0]} rot={[0, 0, Math.PI / 2]} c="#f6f6f2" seg={10} />
          <mesh position={[0.855, 0.05, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.031, 0.07, 10]} /><meshStandardMaterial color="#15181c" /></mesh>
          <Cyl r={0.014} h={0.47} p={[-0.005, 0.15, 0]} rot={[0, 0, Math.PI / 2]} c="#d0402a" seg={8} />
          <Cyl r={0.012} h={0.035} p={[0.245, 0.15, 0]} rot={[0, 0, Math.PI / 2]} c="#15181c" seg={8} />
          <Box s={[0.028, 0.12, 0.012]} p={[0.13, 0.1, 0]} c="#c9cdd1" />
          <Cyl r={0.022} h={0.024} p={[-0.11, 0.05, 0.058]} rot={[Math.PI / 2, 0, 0]} c="#15181c" seg={7} />
        </group>
      </group>
      {/* aducha do cabo mensageiro de seda de 2 pol e o no da retinida no chicote */}
      {[0, 1, 2].map(k => <mesh key={k} position={[KX, B + 0.05 + k * 0.1, KZ]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.34 - k * 0.03, 0.05, 8, 20]} /><meshStandardMaterial color={ROPE} roughness={0.95} /></mesh>)}
      <group ref={knot} userData={{ dyn: true }} visible={false} position={[KX, B + 0.42, KZ]}><mesh><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color={LINE} roughness={0.8} /></mesh></group>
      <instancedMesh ref={msg} args={[undefined, undefined, NLN]} frustumCulled={false}><cylinderGeometry args={[0.026, 0.026, 1, 6]} /><meshStandardMaterial color={ROPE} roughness={0.95} /></instancedMesh>
      <instancedMesh ref={lin} args={[undefined, undefined, NLN * 2]} frustumCulled={false}><cylinderGeometry args={[0.009, 0.009, 1, 5]} /><meshStandardMaterial color={LINE} roughness={0.7} emissive={LINE} emissiveIntensity={0.25} /></instancedMesh>
      <group ref={proj} userData={{ dyn: true }} visible={false}>
        <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.021, 0.021, 0.3, 10]} /><meshStandardMaterial color="#f6f6f2" /></mesh>
        <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.03, 0.03, 0.17, 10]} /><meshStandardMaterial color="#f6f6f2" /></mesh>
        <mesh position={[0, 0.15, 0]}><coneGeometry args={[0.031, 0.07, 10]} /><meshStandardMaterial color="#15181c" /></mesh>
      </group>
    </group>
  )
}

/** Corte "dentro do escovem": tubo esquematico escondido dentro do casco. No referencial do tubo, +y sobe
 *  para o conves e +x e a parede de baixo, onde a amarra se apoia. */
export const HP0: [number, number, number] = [2, DECK_B - 12, -21], TILT = -0.75
const loc = (x: number, y: number, z: number): [number, number, number] => [HP0[0] + x * Math.cos(TILT) - y * Math.sin(TILT), HP0[1] + x * Math.sin(TILT) + y * Math.cos(TILT), HP0[2] + z]
export const hawseCam = () => ({ p: loc(-0.5, 3.0, 0.72), t: loc(0.4, 0.2, -0.05) })

/** Interior do escovem (ilustracao): a amarra sobe pelo tubo e o jato de agua do mar tira a areia e o barro
 *  dos elos; a sujeira escorre pela parede de baixo e cai de volta ao mar. */
export function HawseWash() {
  const ch = useRef<THREE.InstancedMesh>(null!), jet = useRef<THREE.InstancedMesh>(null!), sand = useRef<THREE.InstancedMesh>(null!)
  const geo = useMemo(() => { const t = new THREE.TorusGeometry(0.15, 0.055, 8, 14); t.scale(1, 1.75, 1); return t }, [])
  const o = useMemo(() => new THREE.Object3D(), []), cR = useMemo(() => new THREE.Color('#6e3d27'), []), cS = useMemo(() => new THREE.Color('#b89c62'), []), c = useMemo(() => new THREE.Color(), [])
  const N = 22, NJ = 130, NS = 90, P = 0.444, JY = 0.9, CX = 0.5, R = 1.0
  const root = useRef<THREE.Group>(null!)
  useFrame(() => {
    root.current.visible = A.view === 5
    if (A.view !== 5) return
    const u = A.wash ? M.time * 0.7 : 0, fr = u % 1, k = Math.floor(u)
    for (let i = 0; i < N; i++) { const y = -4.9 + (i + fr) * P
      o.position.set(CX, y, 0); o.rotation.set(0, (i - k) & 1 ? Math.PI / 2 : 0, 0); o.scale.setScalar(1); o.updateMatrix(); ch.current.setMatrixAt(i, o.matrix)
      ch.current.setColorAt(i, c.copy(cR).lerp(cS, A.wash ? Math.min(1, Math.max(0, (JY + 0.5 - y) / 0.9)) : 1)) }
    ch.current.instanceMatrix.needsUpdate = true; if (ch.current.instanceColor) ch.current.instanceColor.needsUpdate = true
    for (let i = 0; i < NJ; i++) { const ph = (M.time * 1.9 + i / NJ) % 1, a = i * 2.4, j = 0.5 + 0.5 * Math.sin(i * 7.3)
      if (ph < 0.3) { const q = ph / 0.3, sp = 0.03 + 0.16 * q; o.position.set(-0.9 + (CX + 0.9) * q, JY + 0.75 - 0.75 * q + sp * Math.cos(a), sp * Math.sin(a)); o.scale.set(1.8, 0.7, 0.7) }
      else { const q = (ph - 0.3) / 0.7; o.position.set(CX + 0.1 + 0.3 * j, JY - q * q * 6.5, (0.1 + 0.5 * q) * Math.sin(a)); o.scale.set(0.7, 2.2, 0.7) }
      o.rotation.set(0, 0, ph < 0.3 ? -0.5 : 0); if (!A.wash) o.scale.setScalar(0.0001); o.updateMatrix(); jet.current.setMatrixAt(i, o.matrix) }
    jet.current.instanceMatrix.needsUpdate = true
    for (let i = 0; i < NS; i++) { const ph = (M.time * 0.8 + i / NS) % 1, a = i * 1.9, j = 0.5 + 0.5 * Math.sin(i * 5.1)
      o.position.set(CX + 0.05 + 0.38 * j, JY - 0.1 - ph * ph * 6, 0.45 * Math.sin(a) * (0.3 + ph)); o.rotation.set(0, 0, 0); o.scale.setScalar(A.wash ? 0.6 + j : 0.0001); o.updateMatrix(); sand.current.setMatrixAt(i, o.matrix) }
    sand.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group ref={root} visible={false} userData={{ dyn: true }} position={HP0} rotation={[0, 0, TILT]}>
      <mesh><cylinderGeometry args={[R, R, 10, 32, 1, true]} /><meshStandardMaterial color="#a9a59b" roughness={0.9} side={THREE.BackSide} /></mesh>
      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[R, 28]} /><meshBasicMaterial color="#dfe9ef" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -5, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[R, 28]} /><meshBasicMaterial color="#1a6a8c" side={THREE.DoubleSide} /></mesh>
      {/* bico do jato de agua do mar, na parede de cima do tubo */}
      <mesh position={[-0.9, JY + 0.78, 0]} rotation={[0, 0, 1.05]}><cylinderGeometry args={[0.05, 0.065, 0.36, 12]} /><meshStandardMaterial color="#2e9b4f" side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={ch} args={[geo, undefined, N]} frustumCulled={false}><meshStandardMaterial roughness={0.95} /></instancedMesh>
      <instancedMesh ref={jet} args={[undefined, undefined, NJ]} frustumCulled={false}><sphereGeometry args={[0.02, 6, 5]} /><meshBasicMaterial color="#d6f0ff" transparent opacity={0.8} /></instancedMesh>
      <instancedMesh ref={sand} args={[undefined, undefined, NS]} frustumCulled={false}><sphereGeometry args={[0.03, 5, 4]} /><meshBasicMaterial color="#8a6c36" /></instancedMesh>
    </group>
  )
}

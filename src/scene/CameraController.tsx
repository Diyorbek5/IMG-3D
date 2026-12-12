import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import type CameraControlsImpl from 'camera-controls';
import { cameraConfig } from '../config/cameraConfig';
import { Path2D } from '../lib/motion';
import { useStore, type CameraPreset } from '../state/store';
import { notifyWalk, walkState } from '../state/walkState';
import { forcedOpenDoors } from './building/RollerShutterDoors';

/**
 * Kamera boshqaruvi: orbit / zoom / pan (camera-controls), ko‘rinishlar orasida silliq o‘tish,
 * obyektga fokuslash va ichki sayr (walkthrough).
 */
export function CameraController() {
  const ref = useRef<CameraControlsImpl>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const get = useThree((s) => s.get);
  const request = useStore((s) => s.camera);
  const walkthrough = useStore((s) => s.walkthrough);
  const first = useRef(true);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const st = useStore.getState();
    if (request.focus) {
      const box = new THREE.Box3(new THREE.Vector3(...request.focus.min), new THREE.Vector3(...request.focus.max));
      const sz = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const radius = Math.max(sz.x, sz.y, sz.z, 6);
      // joriy yo‘nalishni saqlab, obyektga yaqinlashish
      const dir = new THREE.Vector3();
      c.getPosition(dir);
      const tgt = new THREE.Vector3();
      c.getTarget(tgt);
      dir.sub(tgt).normalize();
      if (dir.y < 0.35) dir.y = 0.35;
      dir.normalize();
      const dist = (radius * 0.9) / Math.tan((camera.fov * Math.PI) / 360) + 2;
      const pos = center.clone().addScaledVector(dir, dist);
      c.setLookAt(pos.x, pos.y, pos.z, center.x, center.y, center.z, true);
      st.setActivePreset(null);
      return;
    }
    const preset = request.preset as CameraPreset | undefined;
    if (!preset) return;
    const smooth = !first.current;
    first.current = false;
    if (preset === 'top') {
      const { center, extent } = cameraConfig.top;
      const size = get().size;
      const aspect = size.width / Math.max(1, size.height);
      const t = Math.tan((camera.fov * Math.PI) / 360);
      const h = Math.max(extent[1] / 2 / t, extent[0] / 2 / (t * aspect)) * 1.04;
      c.setLookAt(center[0], h, center[2] + 0.01, center[0], 0, center[2], smooth);
    } else {
      const p = cameraConfig.presets[preset];
      c.setLookAt(...p.position, ...p.target, smooth);
    }
    st.setActivePreset(preset);
    if (preset === 'interior') st.setLayer('roofs', false);
    else if (preset !== 'top') st.setLayer('roofs', true);
    // VIP zal 2-qavatda — ko‘rinishi uchun "2-qavat" qatlami yoqiladi
    if (preset === 'restaurantVip') st.setLayer('upperFloor', true);
  }, [request, camera, get]);

  useEffect(() => {
    if (ref.current) ref.current.enabled = !walkthrough;
  }, [walkthrough]);

  return (
    <>
      <CameraControls
        ref={ref}
        makeDefault
        minDistance={4}
        maxDistance={900}
        maxPolarAngle={Math.PI / 2 - 0.02}
        smoothTime={0.6}
        draggingSmoothTime={0.12}
        dollyToCursor
      />
      {walkthrough && (coarsePointer() ? <Walkthrough controls={ref} /> : <FreeWalk controls={ref} />)}
    </>
  );
}

const coarsePointer = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;


const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'KeyQ', 'KeyE']);

/**
 * Birinchi shaxs ko‘rinishida erkin yurish: WASD / strelkalar — yurish, sichqoncha — atrofga qarash
 * (sahnani bosganda kursor qulflanadi), Shift — yugurish, Q/E — pastga/yuqoriga (qavatlar, tepadan qarash),
 * g‘ildirak — tezlik. Harakat tezlanish va sekinlashish bilan silliq, yurganda bosh biroz chayqaladi.
 */
function FreeWalk({ controls }: { controls: React.RefObject<CameraControlsImpl | null> }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const cfg = cameraConfig.walk;
  const keys = useRef(new Set<string>());
  const pos = useRef(new THREE.Vector3(...cfg.start));
  const vel = useRef(new THREE.Vector3());
  const view = useRef({ yaw: 0, pitch: 0 });
  const bob = useRef(0);
  const tmp = useMemo(() => ({ f: new THREE.Vector3(), r: new THREE.Vector3(), want: new THREE.Vector3(), look: new THREE.Vector3() }), []);

  useEffect(() => {
    const c = controls.current;
    const el = gl.domElement;
    const st = useStore.getState();
    const prevRoofs = st.layers.roofs;
    st.setLayer('roofs', true);
    forcedOpenDoors.add('door-3');
    // boshlanish: hovlida, zavodga qarab
    pos.current.set(...cfg.start);
    const d = new THREE.Vector3(...cfg.lookAt).sub(pos.current).normalize();
    view.current.yaw = Math.atan2(-d.x, -d.z);
    view.current.pitch = Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
    // kamera-controls cheklovlari yurishda yumshatiladi (yuqoriga qarash, yaqin masofa)
    const prev = c ? { min: c.minDistance, maxPolar: c.maxPolarAngle } : null;
    if (c) {
      c.minDistance = 0.01;
      c.maxPolarAngle = Math.PI - 0.01;
    }
    const prevFov = camera.fov;
    const prevNear = camera.near;
    camera.fov = cfg.fov;
    camera.near = 0.15;
    camera.updateProjectionMatrix();

    let dragging = false;
    const look = (dx: number, dy: number) => {
      const v = view.current;
      v.yaw -= dx * 0.0021;
      v.pitch = THREE.MathUtils.clamp(v.pitch - dy * 0.0021, -1.45, 1.45);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      if (document.pointerLockElement !== el) el.requestPointerLock?.()?.catch?.(() => {});
    };
    const onUp = () => (dragging = false);
    const onMove = (e: MouseEvent) => {
      // qulflash paytidagi brauzer "sakrashlari" (juda katta bitta harakat) e’tiborga olinmaydi
      if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return;
      if (document.pointerLockElement === el || dragging) look(e.movementX, e.movementY);
    };
    const onLock = () => {
      walkState.locked = document.pointerLockElement === el;
      notifyWalk();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (MOVE_KEYS.has(e.code)) {
        keys.current.add(e.code);
        if (e.code.startsWith('Arrow')) e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.code);
    const onBlur = () => keys.current.clear();
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      walkState.speed = THREE.MathUtils.clamp(walkState.speed * (e.deltaY < 0 ? 1.15 : 1 / 1.15), 0.3, 6);
      notifyWalk();
    };
    // ?debug rejimida testlar uchun: yurish holatini to‘g‘ridan-to‘g‘ri o‘rnatish
    if (new URLSearchParams(window.location.search).has('debug'))
      Object.assign(window, {
        __walkDebug: (x: number, y: number, z: number, yaw: number, pitch: number) => {
          pos.current.set(x, y, z);
          vel.current.set(0, 0, 0);
          view.current.yaw = yaw;
          view.current.pitch = pitch;
        },
      });
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('mousemove', onMove);
    document.addEventListener('pointerlockchange', onLock);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('pointerlockchange', onLock);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      el.removeEventListener('wheel', onWheel);
      if (document.pointerLockElement === el) document.exitPointerLock?.();
      walkState.locked = false;
      notifyWalk();
      forcedOpenDoors.delete('door-3');
      useStore.getState().setLayer('roofs', prevRoofs);
      if (c && prev) {
        c.minDistance = prev.min;
        c.maxPolarAngle = prev.maxPolar;
      }
      camera.fov = prevFov;
      camera.near = prevNear;
      camera.updateProjectionMatrix();
      // orbitga qaytganda nishon kameradan 12 m oldinda — tabiiy davom
      if (c) {
        const p = pos.current;
        const v = view.current;
        const dir = new THREE.Vector3(-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch));
        const lift = Math.max(0, 4 - p.y);
        c.setLookAt(p.x - dir.x * 4, p.y + lift, p.z - dir.z * 4, p.x + dir.x * 12, p.y + dir.y * 12, p.z + dir.z * 12, true);
      }
    };
  }, [controls, gl, camera, cfg]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const k = keys.current;
    const v = view.current;
    const { f, r, want, look } = tmp;
    f.set(-Math.sin(v.yaw), 0, -Math.cos(v.yaw));
    r.set(Math.cos(v.yaw), 0, -Math.sin(v.yaw));
    const fwd = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    const side = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    const up = (k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0);
    const run = k.has('ShiftLeft') || k.has('ShiftRight');
    const speed = (run ? cfg.run : cfg.speed) * walkState.speed;
    want.set(0, 0, 0).addScaledVector(f, fwd).addScaledVector(r, side);
    if (want.lengthSq() > 0) want.normalize().multiplyScalar(speed);
    want.y = up * speed * 0.6;
    // tezlanish/sekinlashish (inersiya)
    vel.current.lerp(want, 1 - Math.exp(-dt * (want.lengthSq() > 0 ? 7 : 9)));
    const p = pos.current;
    p.addScaledVector(vel.current, dt);
    const b = cfg.bounds;
    p.x = THREE.MathUtils.clamp(p.x, b.x0, b.x1);
    p.z = THREE.MathUtils.clamp(p.z, b.z0, b.z1);
    p.y = THREE.MathUtils.clamp(p.y, 0.6, 120);
    // yurganda yengil chayqalish (faqat yer sathida)
    const hs = Math.hypot(vel.current.x, vel.current.z);
    bob.current += dt * Math.min(hs, 8) * 1.9;
    const bobAmp = p.y < cfg.eye + 0.5 ? Math.min(hs / 6, 1) * 0.035 : 0;
    const eyeY = p.y + Math.sin(bob.current * 2) * bobAmp;
    look.set(-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch));
    controls.current?.setLookAt(p.x, eyeY, p.z, p.x + look.x * 10, eyeY + look.y * 10, p.z + look.z * 10, false);
  });
  return null;
}

/** Ichki hududlar bo‘ylab avtomatik kamera sayri (sensorli ekranlar uchun) */
function Walkthrough({ controls }: { controls: React.RefObject<CameraControlsImpl | null> }) {
  const setWalkthrough = useStore((s) => s.setWalkthrough);
  const cfg = cameraConfig.walkthrough;
  const path = useMemo(() => Path2D.rounded(cfg.points.map((p) => [p[0], p[2]] as [number, number]), 3), [cfg.points]);
  const t0 = useRef<number | null>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  const prevRoofs = useRef(useStore.getState().layers.roofs);

  useEffect(() => {
    forcedOpenDoors.add('door-3');
    const st = useStore.getState();
    prevRoofs.current = st.layers.roofs;
    st.setLayer('roofs', true);
    return () => {
      forcedOpenDoors.delete('door-3');
      useStore.getState().setLayer('roofs', prevRoofs.current);
    };
  }, []);

  useFrame((state) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const el = state.clock.elapsedTime - t0.current;
    const u = Math.min(1, el / cfg.duration);
    // yumshoq boshlanish va tugash
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const s = e * path.length;
    const p = path.poseAt(s);
    const ahead = path.poseAt(Math.min(path.length, s + cfg.lookAhead));
    const eye = cfg.points[0][1];
    look.set(ahead.x, eye - 0.25, ahead.z);
    if (Math.hypot(ahead.x - p.x, ahead.z - p.z) < 4.5) look.set(p.x + Math.cos(p.heading) * 5, eye - 0.25, p.z + Math.sin(p.heading) * 5);
    // kamera camera-controls orqali boshqariladi (foydalanuvchi kiritishi o‘chirilgan)
    controls.current?.setLookAt(p.x, eye, p.z, look.x, look.y, look.z, false);
    if (u >= 1) setWalkthrough(false);
  });
  return null;
}

'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/** Progressive enhancement: the DOM remains the source of geometry and interaction. */
export function ProjectLens({ enabled }: { enabled: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    const stage = element?.parentElement
    if (!element || !stage || !enabled) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: element,
        alpha: true,
        antialias: true,
      })
    } catch {
      return
    }
    let shaderFailed = false
    renderer.debug.onShaderError = () => {
      shaderFailed = true
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
    camera.position.z = 10
    const geometry = new THREE.PlaneGeometry(1, 1, 96, 16)
    const entries = Array.from(
      stage.querySelectorAll<HTMLVideoElement>('.project-media video'),
    ).map((video) => {
      const texture = new THREE.VideoTexture(video)
      texture.colorSpace = THREE.SRGBColorSpace
      const material = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          frame: { value: texture },
          size: { value: new THREE.Vector2(1, 1) },
          fit: { value: new THREE.Vector2(1, 1) },
          mediaSize: { value: new THREE.Vector2(1, 1) },
        },
        vertexShader: `varying vec2 uvFrame; varying float edgeAmount;
          uniform vec2 size;
          void main() {
            uvFrame = uv;
            vec4 point = modelViewMatrix * vec4(position, 1.0);
            float edge = smoothstep(0.43, 1.05, abs(point.x) / (size.x * 0.5));
            edgeAmount = edge;
            point.y += position.y * modelMatrix[1][1] * edge * edge * 0.72;
            gl_Position = projectionMatrix * point;
          }`,
        fragmentShader: `uniform sampler2D frame; uniform vec2 fit; uniform vec2 mediaSize; varying vec2 uvFrame; varying float edgeAmount;
          void main() {
            vec2 corner = abs((uvFrame - 0.5) * mediaSize) - mediaSize * 0.5 + vec2(10.0);
            float borderDistance = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - 10.0;
            float alpha = 1.0 - smoothstep(-1.0, 1.0, borderDistance);
            if (alpha <= 0.0) discard;
            vec2 uv = (uvFrame - 0.5) / fit + 0.5;
            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.055,0.055,0.065,alpha); return; }
            float split = edgeAmount * edgeAmount * 0.0017;
            vec4 color = texture2D(frame, uv);
            color.r = texture2D(frame, uv + vec2(split, 0.0)).r;
            color.b = texture2D(frame, uv - vec2(split, 0.0)).b;
            gl_FragColor = vec4(color.rgb,alpha);
            #include <colorspace_fragment>
          }`,
      })
      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)
      return {
        video,
        texture,
        material,
        mesh,
        media: video.closest<HTMLElement>('.project-media')!,
      }
    })
    let request = 0
    let running = false
    let disposed = false
    let width = 0
    let height = 0
    function draw() {
      if (disposed || !running || shaderFailed) return
      const bounds = stage!.getBoundingClientRect()
      if (width !== bounds.width || height !== bounds.height) {
        width = bounds.width
        height = bounds.height
        renderer.setSize(width, height, false)
        camera.left = -width / 2
        camera.right = width / 2
        camera.top = height / 2
        camera.bottom = -height / 2
        camera.updateProjectionMatrix()
      }
      for (const { video, media, mesh, material } of entries) {
        const rect = media.getBoundingClientRect()
        const ready = video.readyState >= 2 && !video.error
        mesh.visible =
          ready &&
          rect.right > bounds.left - 100 &&
          rect.left < bounds.right + 100
        if (mesh.visible) {
          mesh.position.set(
            rect.left - bounds.left + rect.width / 2 - width / 2,
            height / 2 - (rect.top - bounds.top + rect.height / 2),
            0,
          )
          mesh.scale.set(rect.width, rect.height, 1)
          material.uniforms.size.value.set(width, height)
          material.uniforms.mediaSize.value.set(rect.width, rect.height)
          const videoAspect = video.videoWidth / video.videoHeight
          const rectAspect = rect.width / rect.height
          material.uniforms.fit.value.set(
            Math.min(1, videoAspect / rectAspect),
            Math.min(1, rectAspect / videoAspect),
          )
        } else delete media.dataset.lensReady
      }
      try {
        renderer.render(scene, camera)
      } catch {
        shaderFailed = true
      }
      if (shaderFailed) {
        entries.forEach(({ media }) => {
          delete media.dataset.lensReady
          media
            .closest<HTMLElement>('.project-card')
            ?.style.removeProperty('--detail-opacity')
        })
        renderer.clear()
        running = false
        return
      }
      entries.forEach(({ media, mesh }) => {
        if (mesh.visible) {
          media.dataset.lensReady = 'true'
          const rect = media.getBoundingClientRect()
          const distance =
            Math.abs(rect.left + rect.width / 2 - bounds.left - width / 2) /
            width
          const opacity =
            1 - THREE.MathUtils.smoothstep(distance, 0.2, 0.52) * 0.94
          media
            .closest<HTMLElement>('.project-card')
            ?.style.setProperty('--detail-opacity', String(opacity))
        }
      })
      request = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting && !document.hidden
      if (running) {
        cancelAnimationFrame(request)
        draw()
      } else cancelAnimationFrame(request)
    })
    observer.observe(stage)
    const visibility = () => {
      running =
        !document.hidden &&
        stage.getBoundingClientRect().bottom > 0 &&
        stage.getBoundingClientRect().top < innerHeight
      if (running) {
        cancelAnimationFrame(request)
        draw()
      } else cancelAnimationFrame(request)
    }
    document.addEventListener('visibilitychange', visibility)
    const contextLost = () => {
      disposed = true
      cancelAnimationFrame(request)
      entries.forEach(({ media }) => {
        delete media.dataset.lensReady
        media
          .closest<HTMLElement>('.project-card')
          ?.style.removeProperty('--detail-opacity')
      })
    }
    element.addEventListener('webglcontextlost', contextLost)
    return () => {
      disposed = true
      cancelAnimationFrame(request)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      element.removeEventListener('webglcontextlost', contextLost)
      entries.forEach(({ media, material, texture }) => {
        delete media.dataset.lensReady
        media
          .closest<HTMLElement>('.project-card')
          ?.style.removeProperty('--detail-opacity')
        material.dispose()
        texture.dispose()
      })
      geometry.dispose()
      renderer.dispose()
    }
  }, [enabled])
  return <canvas ref={canvas} className="project-lens" aria-hidden="true" />
}

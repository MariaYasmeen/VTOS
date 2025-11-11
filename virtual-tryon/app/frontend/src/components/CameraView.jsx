import { useEffect, useRef, useState } from 'react'
import { Pose, POSE_CONNECTIONS } from '@mediapipe/pose'
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils'

// CameraView
// - Opens user camera via getUserMedia and displays in <video>
// - Runs MediaPipe Pose for real-time keypoints
// - Draws skeleton overlay on <canvas>
// - Shows alignment silhouette and detects user presence
// - Captures a snapshot when user is aligned and shows a preview
// - Portrait-friendly layout for kiosk touchscreens
export default function CameraView() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [personDetected, setPersonDetected] = useState(false)
  const [showHello, setShowHello] = useState(false)
  const [aligned, setAligned] = useState(false)
  const [snapshotUrl, setSnapshotUrl] = useState('')
  const lastDetectedRef = useRef(Date.now())
  const processingRef = useRef(false)
  const rafRef = useRef(null)
  const alignedRef = useRef(false)
  const alignStartRef = useRef(null)
  const countingRef = useRef(false)
  const countdownTimerRef = useRef(null)
  const [countdownNumber, setCountdownNumber] = useState(null)

  // Assets: try to load from /assets/... with graceful fallback
  const adImgRef = useRef(new Image())
  const silhouetteImgRef = useRef(new Image())
  const [assetsLoaded, setAssetsLoaded] = useState({ ad: false, silhouette: false })

  useEffect(() => {
    const ad = adImgRef.current
    const sil = silhouetteImgRef.current

    const adFallback = () => setAssetsLoaded((s) => ({ ...s, ad: false }))
    const silFallback = () => setAssetsLoaded((s) => ({ ...s, silhouette: false }))

    ad.onload = () => setAssetsLoaded((s) => ({ ...s, ad: true }))
    ad.onerror = adFallback
    sil.onload = () => setAssetsLoaded((s) => ({ ...s, silhouette: true }))
    sil.onerror = silFallback

    // Attempt to load provided asset paths (served by frontend dev server if placed in public or allowed path)
    ad.src = '/assets/ads.jpg'
    sil.src = '/assets/dummy_silhouette.png'

    return () => {
      ad.onload = null
      ad.onerror = null
      sil.onload = null
      sil.onerror = null
    }
  }, [])

  // Camera setup using getUserMedia
  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false,
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        if (videoRef.current) {
  videoRef.current.srcObject = stream

  videoRef.current.onloadedmetadata = () => {
    videoRef.current.play().catch(err => {
      console.error('Video play error:', err)
    })
    setReady(true)
  }
}

        }
      } catch (err) {
        console.error('Camera access error:', err)
      }
    }
    setupCamera()

    return () => {
      try {
        const tracks = videoRef.current?.srcObject?.getTracks?.() || []
        tracks.forEach((t) => t.stop())
      } catch {}
    }
  }, [])

  // Pose detection
  useEffect(() => {
    if (!ready || !videoRef.current) return

    const pose = new Pose({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    })
    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      selfieMode: true,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    })

    const onResults = (results) => {
      const canvas = canvasRef.current
      const video = videoRef.current
      if (!canvas || !video) return

      // Ensure canvas matches the video size
      const w = video.videoWidth || video.clientWidth
      const h = video.videoHeight || video.clientHeight
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const landmarks = results.poseLandmarks || []
      const detected = Array.isArray(landmarks) && landmarks.length > 0
      if (detected) {
        setPersonDetected(true)
        lastDetectedRef.current = Date.now()
      } else {
        setPersonDetected(false)
      }

      // Draw alignment silhouette (centered, semi-transparent) or a fallback guide
      ctx.save()
      ctx.globalAlpha = 0.35
      const sil = silhouetteImgRef.current
      if (assetsLoaded.silhouette && sil?.complete) {
        const targetW = Math.min(w * 0.5, 380)
        const targetH = Math.min(h * 0.7, 640)
        const x = (w - targetW) / 2
        const y = (h - targetH) / 2
        ctx.drawImage(sil, x, y, targetW, targetH)
      } else {
        // Fallback frame rectangle
        const frameW = Math.min(w * 0.5, 380)
        const frameH = Math.min(h * 0.7, 640)
        const x = (w - frameW) / 2
        const y = (h - frameH) / 2
        ctx.fillStyle = '#999'
        ctx.fillRect(x, y, frameW, frameH)
      }
      ctx.restore()

      // Determine alignment: shoulders and hips within center region
      let isAligned = false
      if (detected) {
        const leftShoulder = landmarks[11]
        const rightShoulder = landmarks[12]
        const leftHip = landmarks[23]
        const rightHip = landmarks[24]
        const cx = w / 2
        const cy = h / 2
        const boxW = w * 0.4
        const boxH = h * 0.55
        const inBox = (pt) => {
          const x = pt.x * w
          const y = pt.y * h
          return x > cx - boxW / 2 && x < cx + boxW / 2 && y > cy - boxH / 2 && y < cy + boxH / 2
        }
        isAligned = [leftShoulder, rightShoulder, leftHip, rightHip].every((p) => p && inBox(p))
      }
      alignedRef.current = isAligned
      setAligned(isAligned)

      // Alignment timer to start auto-capture countdown
      const alignThresholdMs = 1500 // 1.5s alignment before countdown
      if (isAligned) {
        if (!alignStartRef.current) alignStartRef.current = Date.now()
        const alignedDuration = Date.now() - (alignStartRef.current || Date.now())
        if (!countingRef.current && alignedDuration >= alignThresholdMs) {
          // Start 3-2-1 countdown
          countingRef.current = true
          setCountdownNumber(3)
          // Clear any previous timer if present
          if (countdownTimerRef.current) clearInterval(countdownTimerRef.current)
          let count = 3
          countdownTimerRef.current = setInterval(() => {
            // Cancel if user moves out of alignment
            if (!alignedRef.current) {
              clearInterval(countdownTimerRef.current)
              countdownTimerRef.current = null
              countingRef.current = false
              setCountdownNumber(null)
              return
            }
            count -= 1
            if (count <= 0) {
              clearInterval(countdownTimerRef.current)
              countdownTimerRef.current = null
              setCountdownNumber(null)
              // Final alignment check before capture
              if (alignedRef.current) {
                captureSnapshot()
              }
              countingRef.current = false
            } else {
              setCountdownNumber(count)
            }
          }, 1000)
        }
      } else {
        // Reset alignment tracking and any ongoing countdown
        alignStartRef.current = null
        if (countingRef.current) {
          clearInterval(countdownTimerRef.current)
          countdownTimerRef.current = null
          countingRef.current = false
          setCountdownNumber(null)
        }
      }

      // Draw alignment bounding box
      ctx.save()
      // Highlight box when countdown is active
      const countdownActive = countingRef.current
      ctx.strokeStyle = isAligned ? (countdownActive ? '#f59e0b' : '#10b981') : '#ef4444'
      ctx.lineWidth = countdownActive ? 4 : 2
      const cx = w / 2
      const cy = h / 2
      const boxW = w * 0.4
      const boxH = h * 0.55
      ctx.strokeRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH)
      ctx.restore()

      // Draw skeleton
      if (detected) {
        drawConnectors(ctx, landmarks, POSE_CONNECTIONS, {
          color: isAligned ? '#10b981' : '#3b82f6',
          lineWidth: 3,
        })
        drawLandmarks(ctx, landmarks, { color: '#111827', lineWidth: 1, radius: 2 })
      }

      // Show ad overlay when no person detected for > 1500ms
      const noPersonTimeoutMs = 1500
      if (!detected && Date.now() - lastDetectedRef.current > noPersonTimeoutMs) {
        ctx.save()
        const ad = adImgRef.current
        if (assetsLoaded.ad && ad?.complete) {
          ctx.globalAlpha = 1
          ctx.drawImage(ad, 0, 0, w, h)
        } else {
          // Fallback ad block
          ctx.fillStyle = '#f59e0b'
          ctx.fillRect(0, 0, w, h)
          ctx.fillStyle = '#1f2937'
          ctx.font = 'bold 36px system-ui'
          ctx.textAlign = 'center'
          ctx.fillText('Ad Placeholder', w / 2, h / 2)
        }
        ctx.restore()
      }

      // Countdown overlay numbers (centered, large)
      if (countdownActive && countdownNumber != null) {
        ctx.save()
        ctx.globalAlpha = 0.85
        ctx.fillStyle = '#111827'
        ctx.font = 'bold 120px system-ui'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(countdownNumber), w / 2, h / 2)
        ctx.restore()
      }
    }

    pose.onResults(onResults)

    const tick = async () => {
      if (!videoRef.current) return
      if (!processingRef.current) {
        processingRef.current = true
        try {
          await pose.send({ image: videoRef.current })
        } catch (e) {
          // Avoid console spam, but keep a breadcrumb
          // console.debug('pose.send error:', e?.message)
        } finally {
          processingRef.current = false
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    // Brief hello screen when person is first detected
    const helloWatcher = setInterval(() => {
      if (personDetected) {
        setShowHello(true)
        setTimeout(() => setShowHello(false), 800)
      }
    }, 2500)

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      clearInterval(helloWatcher)
      try { pose.close && pose.close() } catch {}
    }
  }, [ready])

  // Snapshot capture
  const captureSnapshot = () => {
    if (!alignedRef.current || !videoRef.current) return
    const video = videoRef.current
    const off = document.createElement('canvas')
    off.width = video.videoWidth
    off.height = video.videoHeight
    const ctx = off.getContext('2d')
    ctx.drawImage(video, 0, 0, off.width, off.height)
    setSnapshotUrl(off.toDataURL('image/png'))
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-start">
      <div className="relative w-full max-w-[480px] h-[80vh] bg-black rounded-md overflow-hidden shadow-md">
        {/* Video feed */}
        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />

        {/* Canvas overlay for skeleton, alignment, and ads */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* Hello overlay */}
        {showHello && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <div className="text-3xl font-bold text-gray-800 animate-pulse">Hello</div>
          </div>
        )}

        {/* Snapshot preview */}
        {snapshotUrl && (
          <div className="absolute bottom-3 right-3 border bg-white p-1 rounded shadow-md">
            <img src={snapshotUrl} alt="snapshot" className="w-24 h-24 object-cover" />
          </div>
        )}

        {/* Controls */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`text-xs px-2 py-1 rounded ${aligned ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
            {aligned ? 'Aligned' : 'Not aligned'}
          </span>
          <span className={`text-xs px-2 py-1 rounded ${personDetected ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'}`}>
            {personDetected ? 'Person detected' : 'No person'}
          </span>
        </div>

        <div className="absolute bottom-3 left-3">
          <button
            onClick={captureSnapshot}
            disabled={!aligned}
            className={`px-4 py-2 rounded text-sm font-medium ${aligned ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
          >
            Capture
          </button>
        </div>
      </div>

      {/* Guidance text */}
      <div className="mt-3 text-sm text-gray-600">
        Stand within the frame and face the camera. When aligned, press Capture.
      </div>
    </div>
  )
}
import { useEffect, useState } from 'react'
import CameraView from './components/CameraView'

function App() {
  const [apiMessage, setApiMessage] = useState('')

  useEffect(() => {
    fetch('http://localhost:5000/api/test')
      .then((res) => res.json())
      .then((data) => setApiMessage(data?.message || ''))
      .catch(() => setApiMessage('Backend not reachable yet'))
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <header className="px-6 py-4 border-b bg-white">
        <h1 className="text-2xl font-semibold">Virtual Try-On (Kiosk)</h1>
        <p className="text-sm text-gray-600">Pakistani Clothing: Kameez, Shalwar, Dupatta, Waistcoat, Suits</p>
      </header>

      <main className="p-6 max-w-5xl mx-auto">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="mb-3 text-sm"><span className="font-semibold">API:</span> {apiMessage || 'Checking...'}</div>
          <CameraView />
        </div>
      </main>
    </div>
  )
}

export default App

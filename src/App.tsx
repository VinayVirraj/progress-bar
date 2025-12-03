import './App.css'
import { ProgressiveLimitBar } from './ProgressiveLimitBar'

function App() {

  return (
    <>
      <ProgressiveLimitBar
  n1={110}
  actual={80}
  limits={{
    normal: 100,
    emergency: 120,
    loadDump: 140,
    relayTrip: 164,
  }}
  // height={24}
/>

    </>
  )
}

export default App

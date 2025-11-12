import { useState, useEffect, useRef } from 'react'

function PhaseItem({ phase, category, onUpdate, onDelete }) {
  const [time, setTime] = useState(phase.time || 0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    setTime(phase.time || 0)
  }, [phase.time])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handleStart = () => {
    if (!isRunning) {
      setIsRunning(true)
      intervalRef.current = setInterval(() => {
        setTime(prev => {
          const newTime = prev + 1
          onUpdate(category, phase.id, { time: newTime })
          return newTime
        })
      }, 1000)
    }
  }

  const handlePause = () => {
    if (isRunning) {
      setIsRunning(false)
      clearInterval(intervalRef.current)
    }
  }

  const handleReset = () => {
    setIsRunning(false)
    clearInterval(intervalRef.current)
    setTime(0)
    onUpdate(category, phase.id, { time: 0 })
  }

  return (
    <div className={`phase-item ${category}`}>
      <div className="phase-header">
        <span className="phase-name">{phase.name}</span>
        <button
          className="phase-delete"
          onClick={() => onDelete(category, phase.id)}
        >
          🗑️
        </button>
      </div>
      <div className="stopwatch">
        <div className="stopwatch-display">{formatTime(time)}</div>
        <div className="stopwatch-controls">
          <button className="stopwatch-btn start" onClick={handleStart}>
            ▶️ Start
          </button>
          <button className="stopwatch-btn pause" onClick={handlePause}>
            ⏸️ Pause
          </button>
          <button className="stopwatch-btn reset" onClick={handleReset}>
            🔄 Reset
          </button>
        </div>
      </div>
    </div>
  )
}

export default PhaseItem
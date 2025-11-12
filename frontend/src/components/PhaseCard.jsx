import { useState, useEffect, useRef } from 'react'

function PhaseCard({ category, config, phases, onAddPhase, onUpdatePhase, onDeletePhase }) {
  const [showInput, setShowInput] = useState(false)
  const [phaseName, setPhaseName] = useState('')

  const handleAddPhase = () => {
    if (phaseName.trim()) {
      onAddPhase(category, phaseName.trim())
      setPhaseName('')
      setShowInput(false)
    }
  }

  return (
    <div className="phase-card" style={{ '--category-color': config.color }}>
      <div className="phase-header">
        <button 
          className="add-phase-btn"
          onClick={() => setShowInput(!showInput)}
        >
          <span>+</span>
          <span>Add Phase</span>
        </button>
      </div>

      {showInput && (
        <div className="phase-input-wrapper">
          <input
            type="text"
            value={phaseName}
            onChange={(e) => setPhaseName(e.target.value)}
            placeholder="Enter phase name..."
            onKeyPress={(e) => e.key === 'Enter' && handleAddPhase()}
            autoFocus
          />
          <button onClick={handleAddPhase}>Add</button>
          <button onClick={() => setShowInput(false)}>Cancel</button>
        </div>
      )}

      <div className="phases-grid">
        {phases.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">{config.icon}</span>
            <p>No phases yet. Create one to get started!</p>
          </div>
        ) : (
          phases.map(phase => (
            <PhaseItem
              key={phase._id}
              phase={phase}
              category={category}
              color={config.color}
              onUpdate={onUpdatePhase}
              onDelete={onDeletePhase}
            />
          ))
        )}
      </div>
    </div>
  )
}

function PhaseItem({ phase, category, color, onUpdate, onDelete }) {
  const [time, setTime] = useState(phase.time || 0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    setTime(phase.time || 0)
  }, [phase.time])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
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
      const startTime = new Date().toISOString()
      
      intervalRef.current = setInterval(() => {
        setTime(prev => {
          const newTime = prev + 1
          onUpdate(category, phase._id, { 
            time: newTime,
            startTime: phase.startTime || startTime,
            isRunning: true
          })
          return newTime
        })
      }, 1000)
    }
  }

  const handlePause = () => {
    if (isRunning) {
      setIsRunning(false)
      clearInterval(intervalRef.current)
      onUpdate(category, phase._id, { isRunning: false })
    }
  }

  const handleEnd = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setIsRunning(false)
    
    const endTime = new Date().toISOString()
    const session = {
      startTime: phase.startTime,
      endTime: endTime,
      duration: time
    }
    
    const sessions = phase.sessions || []
    sessions.push(session)
    
    onUpdate(category, phase._id, { 
      endTime,
      sessions,
      isRunning: false
    })
  }

  const handleReset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setIsRunning(false)
    setTime(0)
    onUpdate(category, phase._id, { 
      time: 0,
      startTime: null,
      endTime: null,
      isRunning: false
    })
  }

  const getTotalSessions = () => {
    return phase.sessions?.length || 0
  }

  return (
    <div className="phase-item" style={{ '--phase-color': color }}>
      <div className="phase-item-header">
        <h3>{phase.name}</h3>
        <button 
          className="delete-btn"
          onClick={() => onDelete(category, phase._id)}
        >
          ✕
        </button>
      </div>

      <div className="timer-display">
        <div className="timer-value">{formatTime(time)}</div>
        {getTotalSessions() > 0 && (
          <div className="sessions-count">{getTotalSessions()} sessions</div>
        )}
      </div>

      <div className="timer-controls">
        {!isRunning ? (
          <button className="control-btn start" onClick={handleStart}>
            <span>▶</span>
            <span>Start</span>
          </button>
        ) : (
          <button className="control-btn pause" onClick={handlePause}>
            <span>⏸</span>
            <span>Pause</span>
          </button>
        )}
        
        <button className="control-btn end" onClick={handleEnd} disabled={time === 0}>
          <span>⏹</span>
          <span>End</span>
        </button>
        
        <button className="control-btn reset" onClick={handleReset}>
          <span>↻</span>
          <span>Reset</span>
        </button>
      </div>

      {phase.startTime && (
        <div className="phase-meta">
          <div className="meta-item">
            <span className="meta-label">Started:</span>
            <span className="meta-value">
              {new Date(phase.startTime).toLocaleString('en-US', { 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
          {phase.endTime && (
            <div className="meta-item">
              <span className="meta-label">Ended:</span>
              <span className="meta-value">
                {new Date(phase.endTime).toLocaleString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PhaseCard
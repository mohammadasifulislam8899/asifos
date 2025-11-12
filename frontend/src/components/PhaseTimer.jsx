import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

function PhaseTimer({ phase, category, config, index, onUpdate, onDelete }) {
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

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-dark-900/50 border ${config.border} rounded-xl p-4 hover:border-opacity-50 transition-all`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-mono font-bold text-sm">{phase.name}</h3>
        <button
          onClick={() => onDelete(category, phase._id)}
          className="text-red-400 hover:text-red-300 transition-colors text-sm"
        >
          ✕
        </button>
      </div>

      <div className={`text-center py-4 mb-3 bg-gradient-to-r ${config.color} bg-opacity-10 rounded-lg`}>
        <div className="text-3xl font-bold font-mono">{formatTime(time)}</div>
        {phase.sessions && phase.sessions.length > 0 && (
          <div className="text-xs text-gray-500 mt-1 font-mono">
            {phase.sessions.length} session{phase.sessions.length > 1 ? 's' : ''}
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={isRunning ? handlePause : handleStart}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
            isRunning
              ? 'bg-orange-500 hover:bg-orange-600'
              : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          {isRunning ? '⏸' : '▶'}
        </button>
        <button
          onClick={handleEnd}
          disabled={time === 0}
          className="px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-xs font-mono font-bold transition-all"
        >
          ⏹
        </button>
        <button
          onClick={handleReset}
          className="px-3 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-xs font-mono font-bold transition-all"
        >
          ↻
        </button>
        <div className={`px-3 py-2 bg-gradient-to-r ${config.color} rounded-lg flex items-center justify-center text-lg`}>
          {config.icon}
        </div>
      </div>

      {phase.startTime && (
        <div className="mt-3 pt-3 border-t border-gray-800/50 text-xs text-gray-500 font-mono">
          Started: {new Date(phase.startTime).toLocaleString('en-US', { 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      )}
    </motion.div>
  )
}

export default PhaseTimer
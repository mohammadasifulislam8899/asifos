import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const categoryConfig = {
  android: { name: 'Android', color: '#10b981', icon: '📱' },
  iot: { name: 'IoT', color: '#3b82f6', icon: '🔌' },
  backend: { name: 'Backend', color: '#f59e0b', icon: '⚙️' },
  study: { name: 'Study', color: '#8b5cf6', icon: '📚' }
}

const CategorySection = ({ categories, onAddPhase, onUpdatePhase, onDeletePhase }) => {
  const [activeCategory, setActiveCategory] = useState('android')
  const [newPhaseName, setNewPhaseName] = useState('')
  const [timers, setTimers] = useState({})

  const handleAddPhase = (e) => {
    e.preventDefault()
    if (newPhaseName.trim()) {
      onAddPhase(activeCategory, newPhaseName.trim())
      setNewPhaseName('')
    }
  }

  const toggleTimer = (phaseId) => {
    if (timers[phaseId]) {
      clearInterval(timers[phaseId].interval)
      const phase = categories[activeCategory].find(p => p._id === phaseId)
      onUpdatePhase(activeCategory, phaseId, { time: timers[phaseId].time })
      setTimers(prev => {
        const newTimers = { ...prev }
        delete newTimers[phaseId]
        return newTimers
      })
    } else {
      const phase = categories[activeCategory].find(p => p._id === phaseId)
      const interval = setInterval(() => {
        setTimers(prev => ({
          ...prev,
          [phaseId]: { ...prev[phaseId], time: (prev[phaseId]?.time || phase.time || 0) + 1 }
        }))
      }, 1000)
      setTimers(prev => ({
        ...prev,
        [phaseId]: { interval, time: phase.time || 0 }
      }))
    }
  }

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const currentPhases = categories[activeCategory] || []

  return (
    <div className="section-container">
      {/* Header */}
      <div className="section-header">
        <div className="section-header-left">
          <div className="section-icon section-icon-purple">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
          </div>
          <div>
            <h2 className="section-title">Learning Phases</h2>
            <p className="section-subtitle">Track your progress</p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {Object.entries(categoryConfig).map(([key, config]) => (
          <button
            key={key}
            onClick={() => setActiveCategory(key)}
            className={`category-tab ${activeCategory === key ? 'category-tab-active' : ''}`}
            style={{
              '--category-color': config.color
            }}
          >
            <span className="category-icon">{config.icon}</span>
            <span className="category-name">{config.name}</span>
            <span className="category-count">{categories[key]?.length || 0}</span>
          </button>
        ))}
      </div>

      {/* Add Phase Form */}
      <form onSubmit={handleAddPhase} className="phase-form">
        <input
          type="text"
          value={newPhaseName}
          onChange={(e) => setNewPhaseName(e.target.value)}
          placeholder={`Add ${categoryConfig[activeCategory].name} phase...`}
          className="phase-input"
        />
        <button type="submit" className="phase-submit-btn">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </button>
      </form>

      {/* Phase List */}
      <div className="phase-list">
        <AnimatePresence mode="popLayout">
          {currentPhases.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="empty-state"
            >
              <div className="empty-icon">{categoryConfig[activeCategory].icon}</div>
              <p className="empty-text">No phases yet</p>
            </motion.div>
          ) : (
            currentPhases.map((phase, index) => {
              const currentTime = timers[phase._id]?.time ?? phase.time ?? 0
              const isRunning = !!timers[phase._id]

              return (
                <motion.div
                  key={phase._id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="phase-card"
                >
                  <div className="phase-header">
                    <div className="phase-info">
                      <h3 className="phase-name">{phase.name}</h3>
                      <div className="phase-timer">
                        <svg viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                        <span className={isRunning ? 'timer-running' : ''}>
                          {formatTime(currentTime)}
                        </span>
                      </div>
                    </div>
                    <div className="phase-actions">
                      <button
                        onClick={() => toggleTimer(phase._id)}
                        className={`timer-btn ${isRunning ? 'timer-btn-stop' : 'timer-btn-start'}`}
                      >
                        {isRunning ? (
                          <svg viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                      <button
                        onClick={() => onDeletePhase(activeCategory, phase._id)}
                        className="delete-btn"
                      >
                        <svg viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default CategorySection
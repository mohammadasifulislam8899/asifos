import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import RainEffect from './components/RainEffect'
import TodoSection from './components/TodoSection'
import CategorySection from './components/Categories'
import PlanningSection from './components/PlanningSection'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function App() {
  const [data, setData] = useState({
    todos: [],
    categories: { android: [], iot: [], backend: [], study: [] },
    plans: []
  })
  const [loading, setLoading] = useState(true)
  const [notification, setNotification] = useState(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    loadData()
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const loadData = async () => {
    try {
      const response = await axios.get(`${API_URL}/data`)
      if (response.data.success) {
        setData(response.data.data)
      }
      setLoading(false)
    } catch (error) {
      console.error('Error loading data:', error)
      setLoading(false)
    }
  }

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  // Todo operations
  const addTodo = async (text) => {
    try {
      const response = await axios.post(`${API_URL}/todos`, { text })
      if (response.data.success) {
        setData(prev => ({
          ...prev,
          todos: [response.data.todo, ...prev.todos]
        }))
        showNotification('Task added successfully!', 'success')
      }
    } catch (error) {
      showNotification('Failed to add task', 'error')
    }
  }

  const toggleTodo = async (id) => {
    const todo = data.todos.find(t => t._id === id)
    try {
      await axios.put(`${API_URL}/todos/${id}`, { completed: !todo.completed })
      setData(prev => ({
        ...prev,
        todos: prev.todos.map(t => t._id === id ? { ...t, completed: !t.completed } : t)
      }))
    } catch (error) {
      showNotification('Failed to update', 'error')
    }
  }

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/todos/${id}`)
      setData(prev => ({
        ...prev,
        todos: prev.todos.filter(t => t._id !== id)
      }))
      showNotification('Task deleted', 'info')
    } catch (error) {
      showNotification('Failed to delete', 'error')
    }
  }

  // Phase operations
  const addPhase = async (category, name) => {
    try {
      const response = await axios.post(`${API_URL}/categories/${category}/phases`, { name })
      if (response.data.success) {
        setData(prev => ({
          ...prev,
          categories: {
            ...prev.categories,
            [category]: [response.data.phase, ...prev.categories[category]]
          }
        }))
        showNotification('Phase added!', 'success')
      }
    } catch (error) {
      showNotification('Failed to add phase', 'error')
    }
  }

  const updatePhase = async (category, id, updates) => {
    try {
      await axios.put(`${API_URL}/categories/${category}/phases/${id}`, updates)
      setData(prev => ({
        ...prev,
        categories: {
          ...prev.categories,
          [category]: prev.categories[category].map(p =>
            p._id === id ? { ...p, ...updates } : p
          )
        }
      }))
    } catch (error) {
      console.error('Failed to update phase:', error)
    }
  }

  const deletePhase = async (category, id) => {
    try {
      await axios.delete(`${API_URL}/categories/${category}/phases/${id}`)
      setData(prev => ({
        ...prev,
        categories: {
          ...prev.categories,
          [category]: prev.categories[category].filter(p => p._id !== id)
        }
      }))
      showNotification('Phase deleted', 'info')
    } catch (error) {
      showNotification('Failed to delete', 'error')
    }
  }

  // Plan operations
  const addPlan = async (plan) => {
    try {
      const response = await axios.post(`${API_URL}/plans`, plan)
      if (response.data.success) {
        setData(prev => ({
          ...prev,
          plans: [response.data.plan, ...prev.plans]
        }))
        showNotification('Plan created!', 'success')
      }
    } catch (error) {
      showNotification('Failed to add plan', 'error')
    }
  }

  const updatePlan = async (id, updates) => {
    try {
      await axios.put(`${API_URL}/plans/${id}`, updates)
      setData(prev => ({
        ...prev,
        plans: prev.plans.map(p => p._id === id ? { ...p, ...updates } : p)
      }))
    } catch (error) {
      showNotification('Failed to update', 'error')
    }
  }

  const deletePlan = async (id) => {
    try {
      await axios.delete(`${API_URL}/plans/${id}`)
      setData(prev => ({
        ...prev,
        plans: prev.plans.filter(p => p._id !== id)
      }))
      showNotification('Plan deleted', 'info')
    } catch (error) {
      showNotification('Failed to delete', 'error')
    }
  }

  const getTotalTime = () => {
    let total = 0
    Object.values(data.categories).forEach(phases => {
      phases.forEach(phase => {
        total += phase.time || 0
      })
    })
    return total
  }

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    return h > 0 ? `${h}h ${m}m` : `${m}m`
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <RainEffect />
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="loading-content"
        >
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <h2 className="loading-title">AsifOS</h2>
          <p className="loading-subtitle">Initializing workspace...</p>
          <div className="loading-bar">
            <motion.div
              className="loading-progress"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </div>
    )
  }

  const completionRate = data.todos.length > 0
    ? Math.round((data.todos.filter(t => t.completed).length / data.todos.length) * 100)
    : 0

  return (
    <div className="app-container">
      <RainEffect />

      {/* Ambient Background */}
      <div className="ambient-bg">
        <div className="ambient-orb ambient-orb-1"></div>
        <div className="ambient-orb ambient-orb-2"></div>
        <div className="ambient-orb ambient-orb-3"></div>
        <div className="grid-overlay"></div>
      </div>

      {/* Notification System */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 100 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="notification-container"
          >
            <div className={`notification notification-${notification.type}`}>
              <div className="notification-icon">
                {notification.type === 'success' && (
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l3 3 7-7" />
                  </svg>
                )}
                {notification.type === 'error' && (
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 5l10 10M5 15L15 5" />
                  </svg>
                )}
                {notification.type === 'info' && (
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 11v-1m0-4h.01M19 10a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <div className="notification-content">
                <p className="notification-message">{notification.message}</p>
              </div>
              <button 
                onClick={() => setNotification(null)}
                className="notification-close"
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5l10 10M5 15L15 5" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="app-header"
      >
        <div className="header-container">
          <div className="header-top">
            {/* Brand */}
            <div className="brand-section">
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                className="brand-logo"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </motion.div>
              <div className="brand-info">
                <h1 className="brand-title">AsifOS</h1>
                <p className="brand-subtitle">Productivity Hub</p>
              </div>
            </div>

            {/* Clock & Status */}
            <div className="header-right">
              <div className="clock-widget">
                <div className="clock-time">
                  {currentTime.toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: false
                  })}
                </div>
                <div className="clock-date">
                  {currentTime.toLocaleDateString('en-US', { 
                    weekday: 'short',
                    month: 'short', 
                    day: 'numeric'
                  })}
                </div>
              </div>
              <div className="status-badge">
                <span className="status-dot"></span>
                <span className="status-text">Live</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="header-stats">
            <div className="stat-card">
              <div className="stat-icon stat-icon-blue">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-8a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h0a2 2 0 002-2M9 5a2 2 0 012-2h0a2 2 0 012 2" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="stat-value">{data.todos.length}</div>
                <div className="stat-label">Tasks</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon-green">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="stat-value">{completionRate}%</div>
                <div className="stat-label">Complete</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon-orange">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="stat-value">{formatTime(getTotalTime())}</div>
                <div className="stat-label">Tracked</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon-purple">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="stat-content">
                <div className="stat-value">{data.plans.length}</div>
                <div className="stat-label">Plans</div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="header-progress">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="app-main">
        <div className="dashboard-grid">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="dashboard-column"
          >
            <TodoSection
              todos={data.todos}
              onAdd={addTodo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="dashboard-column dashboard-column-wide"
          >
            <CategorySection
              categories={data.categories}
              onAddPhase={addPhase}
              onUpdatePhase={updatePhase}
              onDeletePhase={deletePhase}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="dashboard-column"
          >
            <PlanningSection
              plans={data.plans}
              onAddPlan={addPlan}
              onUpdatePlan={updatePlan}
              onDeletePlan={deletePlan}
            />
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <span className="footer-brand">AsifOS v2.0</span>
          <span className="footer-separator">•</span>
          <span>Powered by React & MongoDB</span>
          <span className="footer-separator">•</span>
          <span className="footer-status">
            <svg viewBox="0 0 8 8" fill="currentColor">
              <circle cx="4" cy="4" r="3" />
            </svg>
            Auto-save enabled
          </span>
        </div>
      </footer>
    </div>
  )
}

export default App
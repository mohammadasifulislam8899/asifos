import { useState, useEffect } from 'react'
import axios from 'axios'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Categories from './components/Categories'
import Planning from './components/Planning'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function App() {
  const [activeView, setActiveView] = useState('dashboard')
  const [data, setData] = useState({
    todos: [],
    categories: { android: [], iot: [], backend: [], study: [] },
    plans: []
  })
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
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
      showNotification('Failed to load data', 'error')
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
        showNotification('Todo added!')
      }
    } catch (error) {
      showNotification('Failed to add todo', 'error')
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
      showNotification('Failed to update todo', 'error')
    }
  }

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/todos/${id}`)
      setData(prev => ({
        ...prev,
        todos: prev.todos.filter(t => t._id !== id)
      }))
      showNotification('Todo deleted!')
    } catch (error) {
      showNotification('Failed to delete todo', 'error')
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
        showNotification('Phase added!')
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
      showNotification('Failed to update phase', 'error')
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
      showNotification('Phase deleted!')
    } catch (error) {
      showNotification('Failed to delete phase', 'error')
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
        showNotification('Plan added!')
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
      showNotification('Failed to update plan', 'error')
    }
  }

  const deletePlan = async (id) => {
    try {
      await axios.delete(`${API_URL}/plans/${id}`)
      setData(prev => ({
        ...prev,
        plans: prev.plans.filter(p => p._id !== id)
      }))
      showNotification('Plan deleted!')
    } catch (error) {
      showNotification('Failed to delete plan', 'error')
    }
  }

  if (loading) {
    return (
      <div className="asifos">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(99, 102, 241, 0.3)',
            borderTop: '4px solid #6366f1',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ color: '#e4e4e7' }}>Loading AsifOS...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="asifos">
      {notification && (
        <div className={`notification ${notification.type}`}>
          <span>{notification.type === 'success' ? '✓' : '✕'}</span>
          <span>{notification.message}</span>
        </div>
      )}

      <Sidebar activeView={activeView} setActiveView={setActiveView} />

      <main className="main-content">
        {activeView === 'dashboard' && (
          <Dashboard 
            data={data}
            onAddTodo={addTodo}
            onToggleTodo={toggleTodo}
            onDeleteTodo={deleteTodo}
          />
        )}
        
        {activeView === 'categories' && (
          <Categories
            categories={data.categories}
            onAddPhase={addPhase}
            onUpdatePhase={updatePhase}
            onDeletePhase={deletePhase}
          />
        )}
        
        {activeView === 'planning' && (
          <Planning
            plans={data.plans}
            onAddPlan={addPlan}
            onUpdatePlan={updatePlan}
            onDeletePlan={deletePlan}
          />
        )}
      </main>
    </div>
  )
}

export default App
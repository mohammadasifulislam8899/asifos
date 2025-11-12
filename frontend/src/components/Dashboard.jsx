import { useState } from 'react'

function Dashboard({ data, onAddTodo, onToggleTodo, onDeleteTodo }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      onAddTodo(input.trim())
      setInput('')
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
    return `${h}h ${m}m`
  }

  const stats = [
    { label: 'Total Tasks', value: data.todos.length, icon: '📝', color: '#6366f1' },
    { label: 'Completed', value: data.todos.filter(t => t.completed).length, icon: '✓', color: '#10b981' },
    { label: 'Time Tracked', value: formatTime(getTotalTime()), icon: '⏱️', color: '#f59e0b' },
    { label: 'Future Plans', value: data.plans?.length || 0, icon: '📅', color: '#8b5cf6' }
  ]

  return (
    <div className="dashboard">
      <header className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's your overview</p>
        </div>
      </header>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card" style={{ '--accent': stat.color }}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="quick-todos">
        <h2 className="section-title">Quick Tasks</h2>
        
        <form onSubmit={handleSubmit} className="todo-input">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a quick task..."
          />
          <button type="submit">
            <span>+</span>
          </button>
        </form>

        <div className="todos-list">
          {data.todos.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📝</span>
              <p>No tasks yet. Add one to get started!</p>
            </div>
          ) : (
            data.todos.map(todo => (
              <div key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <label className="todo-checkbox">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => onToggleTodo(todo._id)}
                  />
                  <span className="checkmark"></span>
                </label>
                <span className="todo-text">{todo.text}</span>
                <button className="todo-delete" onClick={() => onDeleteTodo(todo._id)}>
                  ✕
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
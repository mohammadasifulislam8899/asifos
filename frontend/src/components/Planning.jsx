import { useState } from 'react'

function Planning({ plans, onAddPlan, onUpdatePlan, onDeletePlan }) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    category: 'android'
  })
  const [filterDate, setFilterDate] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.title && formData.date) {
      onAddPlan(formData)
      setFormData({ title: '', description: '', date: '', category: 'android' })
      setShowForm(false)
    }
  }

  const categoryConfig = {
    android: { icon: '🤖', color: '#3ddc84' },
    iot: { icon: '📡', color: '#ff6b6b' },
    backend: { icon: '⚙️', color: '#4ecdc4' },
    study: { icon: '📚', color: '#ffd93d' }
  }

  const groupPlansByDate = () => {
    const grouped = {}
    const filteredPlans = filterDate 
      ? plans.filter(p => p.date === filterDate)
      : plans

    filteredPlans.forEach(plan => {
      if (!grouped[plan.date]) {
        grouped[plan.date] = []
      }
      grouped[plan.date].push(plan)
    })

    return Object.keys(grouped).sort().map(date => ({
      date,
      plans: grouped[date]
    }))
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow'
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="planning-view">
      <header className="page-header">
        <div>
          <h1 className="page-title">Future Planning</h1>
          <p className="page-subtitle">Schedule your upcoming tasks</p>
        </div>
        <button 
          className="primary-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <span>+</span>
          <span>New Plan</span>
        </button>
      </header>

      {showForm && (
        <div className="plan-form-wrapper">
          <form className="plan-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <input
                type="text"
                placeholder="Plan title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="android">Android</option>
                <option value="iot">IoT</option>
                <option value="backend">Backend</option>
                <option value="study">Study</option>
              </select>
            </div>
            
            <textarea
              placeholder="Description (optional)..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
            />
            
            <div className="form-row">
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
              <button type="submit">Add Plan</button>
              <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="plans-filter">
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          placeholder="Filter by date..."
        />
        {filterDate && (
          <button onClick={() => setFilterDate('')}>Clear Filter</button>
        )}
      </div>

      <div className="plans-timeline">
        {groupPlansByDate().length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📅</span>
            <p>No plans yet. Create one to get started!</p>
          </div>
        ) : (
          groupPlansByDate().map(({ date, plans }) => (
            <div key={date} className="date-group">
              <h3 className="date-header">{formatDate(date)}</h3>
              
              <div className="plans-list">
                {plans.map(plan => (
                  <div 
                    key={plan._id} 
                    className={`plan-item ${plan.completed ? 'completed' : ''}`}
                    style={{ '--plan-color': categoryConfig[plan.category].color }}
                  >
                    <div className="plan-icon">
                      {categoryConfig[plan.category].icon}
                    </div>
                    
                    <div className="plan-content">
                      <h4>{plan.title}</h4>
                      {plan.description && <p>{plan.description}</p>}
                      <span className="plan-category">{plan.category}</span>
                    </div>
                    
                    <div className="plan-actions">
                      <button
                        className="toggle-complete"
                        onClick={() => onUpdatePlan(plan._id, { completed: !plan.completed })}
                      >
                        {plan.completed ? '✓' : '○'}
                      </button>
                      <button
                        className="delete-plan"
                        onClick={() => onDeletePlan(plan._id)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Planning
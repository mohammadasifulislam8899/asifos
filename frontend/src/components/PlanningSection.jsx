import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const PlanningSection = ({ plans, onAddPlan, onUpdatePlan, onDeletePlan }) => {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    priority: 'medium'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.title.trim()) {
      onAddPlan(formData)
      setFormData({ title: '', description: '', date: '', priority: 'medium' })
      setShowForm(false)
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#ef4444'
      case 'medium': return '#f59e0b'
      case 'low': return '#10b981'
      default: return '#6b7280'
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'No date'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="section-container">
      {/* Header */}
      <div className="section-header">
        <div className="section-header-left">
          <div className="section-icon section-icon-orange">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="section-title">Future Plans</h2>
            <p className="section-subtitle">{plans.length} scheduled</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="add-plan-btn"
        >
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Add Plan Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="plan-form"
          >
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Plan title..."
              className="plan-input"
              autoFocus
            />
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description (optional)"
              className="plan-textarea"
              rows={2}
            />
            <div className="plan-form-row">
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="plan-date-input"
              />
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="plan-priority-select"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="plan-form-actions">
              <button type="button" onClick={() => setShowForm(false)} className="plan-cancel-btn">
                Cancel
              </button>
              <button type="submit" className="plan-save-btn">
                Save Plan
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Plans List */}
      <div className="plans-list">
        <AnimatePresence mode="popLayout">
          {plans.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="empty-state"
            >
              <div className="empty-icon">📅</div>
              <p className="empty-text">No plans yet</p>
            </motion.div>
          ) : (
            plans.map((plan, index) => (
              <motion.div
                key={plan._id}
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                className="plan-card"
              >
                <div
                  className="plan-priority-indicator"
                  style={{ backgroundColor: getPriorityColor(plan.priority) }}
                />
                <div className="plan-content">
                  <h3 className="plan-title">{plan.title}</h3>
                  {plan.description && (
                    <p className="plan-description">{plan.description}</p>
                  )}
                  <div className="plan-meta">
                    <div className="plan-date">
                      <svg viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                      {formatDate(plan.date)}
                    </div>
                    <span className={`plan-priority-badge plan-priority-${plan.priority}`}>
                      {plan.priority}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onDeletePlan(plan._id)}
                  className="plan-delete-btn"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default PlanningSection
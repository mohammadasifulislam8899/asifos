import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TodoSection = ({ todos, onAdd, onToggle, onDelete }) => {
  const [newTodo, setNewTodo] = useState('')
  const [filter, setFilter] = useState('all') // all, active, completed

  const handleSubmit = (e) => {
    e.preventDefault()
    if (newTodo.trim()) {
      onAdd(newTodo.trim())
      setNewTodo('')
    }
  }

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  const stats = {
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length
  }

  return (
    <div className="section-container">
      {/* Header */}
      <div className="section-header">
        <div className="section-header-left">
          <div className="section-icon section-icon-blue">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-8a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h0a2 2 0 002-2M9 5a2 2 0 012-2h0a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <div>
            <h2 className="section-title">Quick Tasks</h2>
            <p className="section-subtitle">{stats.active} active</p>
          </div>
        </div>
      </div>

      {/* Add Todo Form */}
      <form onSubmit={handleSubmit} className="todo-form">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="What needs to be done?"
          className="todo-input"
        />
        <button type="submit" className="todo-submit-btn">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button
          onClick={() => setFilter('all')}
          className={`filter-tab ${filter === 'all' ? 'filter-tab-active' : ''}`}
        >
          All <span className="filter-badge">{stats.total}</span>
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`filter-tab ${filter === 'active' ? 'filter-tab-active' : ''}`}
        >
          Active <span className="filter-badge">{stats.active}</span>
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`filter-tab ${filter === 'completed' ? 'filter-tab-active' : ''}`}
        >
          Done <span className="filter-badge">{stats.completed}</span>
        </button>
      </div>

      {/* Todo List */}
      <div className="todo-list">
        <AnimatePresence mode="popLayout">
          {filteredTodos.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="empty-state"
            >
              <div className="empty-icon">
                {filter === 'completed' ? '🎉' : '📝'}
              </div>
              <p className="empty-text">
                {filter === 'completed' 
                  ? 'No completed tasks yet' 
                  : 'No tasks to show'}
              </p>
            </motion.div>
          ) : (
            filteredTodos.map((todo, index) => (
              <motion.div
                key={todo._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: index * 0.05 }}
                className="todo-item"
              >
                <button
                  onClick={() => onToggle(todo._id)}
                  className="todo-checkbox"
                >
                  {todo.completed && (
                    <motion.svg
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </motion.svg>
                  )}
                </button>
                <span className={`todo-text ${todo.completed ? 'todo-text-completed' : ''}`}>
                  {todo.text}
                </span>
                <button
                  onClick={() => onDelete(todo._id)}
                  className="todo-delete-btn"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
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

export default TodoSection
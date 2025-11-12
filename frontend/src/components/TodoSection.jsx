import { useState } from 'react'

function TodoSection({ todos, onAdd, onToggle, onDelete }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      onAdd(input.trim())
      setInput('')
    }
  }

  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">📝 Quick Notes</div>
        <div className="card-subtitle">Your daily quick todos</div>
      </div>

      <form onSubmit={handleSubmit} className="add-todo">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a quick note..."
        />
        <button type="submit">Add</button>
      </form>

      <div className="todo-list">
        {todos.length === 0 ? (
          <div className="empty-state">No notes yet!</div>
        ) : (
          todos.map(todo => (
            <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                className="todo-checkbox"
                checked={todo.completed}
                onChange={() => onToggle(todo.id)}
              />
              <span className="todo-text">{todo.text}</span>
              <button className="todo-delete" onClick={() => onDelete(todo.id)}>
                🗑️
              </button>
            </div>
          ))
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-value">{todos.length}</div>
          <div className="stat-label">Total</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{completedCount}</div>
          <div className="stat-label">Done</div>
        </div>
      </div>
    </div>
  )
}

export default TodoSection
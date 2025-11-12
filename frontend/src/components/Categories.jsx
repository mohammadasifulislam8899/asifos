import { useState } from 'react'
import PhaseCard from './PhaseCard'

function Categories({ categories, onAddPhase, onUpdatePhase, onDeletePhase }) {
  const [activeCategory, setActiveCategory] = useState('android')

  const categoryConfig = {
    android: { icon: '🤖', title: 'Android', color: '#3ddc84' },
    iot: { icon: '📡', title: 'IoT', color: '#ff6b6b' },
    backend: { icon: '⚙️', title: 'Backend', color: '#4ecdc4' },
    study: { icon: '📚', title: 'Study', color: '#ffd93d' }
  }

  return (
    <div className="categories-view">
      <header className="page-header">
        <h1 className="page-title">Categories</h1>
        <p className="page-subtitle">Track your project phases</p>
      </header>

      <div className="category-tabs">
        {Object.keys(categoryConfig).map(key => (
          <button
            key={key}
            className={`category-tab ${activeCategory === key ? 'active' : ''}`}
            onClick={() => setActiveCategory(key)}
            style={{ '--category-color': categoryConfig[key].color }}
          >
            <span className="tab-icon">{categoryConfig[key].icon}</span>
            <span className="tab-label">{categoryConfig[key].title}</span>
            <span className="tab-count">{categories[key].length}</span>
          </button>
        ))}
      </div>

      <PhaseCard
        category={activeCategory}
        config={categoryConfig[activeCategory]}
        phases={categories[activeCategory]}
        onAddPhase={onAddPhase}
        onUpdatePhase={onUpdatePhase}
        onDeletePhase={onDeletePhase}
      />
    </div>
  )
}

export default Categories
import { useState, useEffect } from 'react'

function Header() {
  const [dateTime, setDateTime] = useState({
    date: '',
    time: ''
  })

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date()
      setDateTime({
        date: now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }),
        time: now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      })
    }

    updateDateTime()
    const interval = setInterval(updateDateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="header">
      <div className="logo">
        <div className="logo-icon">⚡</div>
        <div className="logo-text">
          <h1>TaskFlow Pro</h1>
          <p>Advanced Project Management</p>
        </div>
      </div>

      <div className="datetime-widget">
        <div className="datetime-item">
          <div className="datetime-label">Date</div>
          <div className="datetime-value">{dateTime.date}</div>
        </div>
        <div className="datetime-item">
          <div className="datetime-label">Time</div>
          <div className="datetime-value">{dateTime.time}</div>
        </div>
      </div>

      <div className="auto-save-badge">
        <div className="save-indicator"></div>
        <span>Auto-Saving</span>
      </div>
    </div>
  )
}

export default Header
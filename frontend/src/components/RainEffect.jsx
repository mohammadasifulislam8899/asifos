import { useEffect, useState } from 'react'

const RainEffect = () => {
  const [drops, setDrops] = useState([])

  useEffect(() => {
    const rainDrops = []
    for (let i = 0; i < 50; i++) {
      rainDrops.push({
        id: i,
        left: Math.random() * 100,
        animationDuration: Math.random() * 1 + 0.5,
        animationDelay: Math.random() * 2,
        opacity: Math.random() * 0.3 + 0.1
      })
    }
    setDrops(rainDrops)
  }, [])

  return (
    <div className="rain-container">
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="rain-drop"
          style={{
            left: `${drop.left}%`,
            animationDuration: `${drop.animationDuration}s`,
            animationDelay: `${drop.animationDelay}s`,
            opacity: drop.opacity
          }}
        />
      ))}
    </div>
  )
}

export default RainEffect
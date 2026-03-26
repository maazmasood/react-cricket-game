import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

// ---------------- Probability configs ----------------
const BATTING_STYLES = {
  aggressive: {
    label: 'Aggressive',
    icon: '🔥',
    segments: [
      { outcome: 'W', runs: 0, prob: 0.3, color: '#e53e3e', label: 'WICKET', emoji: '💀' },
      { outcome: '0', runs: 0, prob: 0.1, color: '#718096', label: '0 RUNS', emoji: '😑' },
      { outcome: '1', runs: 1, prob: 0.1, color: '#4299e1', label: '1 RUN', emoji: '✅' },
      { outcome: '2', runs: 2, prob: 0.1, color: '#48bb78', label: '2 RUNS', emoji: '👍' },
      { outcome: '3', runs: 3, prob: 0.05, color: '#9f7aea', label: '3 RUNS', emoji: '👏' },
      { outcome: '4', runs: 4, prob: 0.2, color: '#f6ad55', label: 'FOUR!', emoji: '🔵' },
      { outcome: '6', runs: 6, prob: 0.15, color: '#f6e05e', label: 'SIX!', emoji: '🚀' },
    ],
  },
  defensive: {
    label: 'Defensive',
    icon: '🛡️',
    segments: [
      { outcome: 'W', runs: 0, prob: 0.1, color: '#e53e3e', label: 'WICKET', emoji: '💀' },
      { outcome: '0', runs: 0, prob: 0.3, color: '#718096', label: '0 RUNS', emoji: '😑' },
      { outcome: '1', runs: 1, prob: 0.3, color: '#4299e1', label: '1 RUN', emoji: '✅' },
      { outcome: '2', runs: 2, prob: 0.15, color: '#48bb78', label: '2 RUNS', emoji: '👍' },
      { outcome: '3', runs: 3, prob: 0.07, color: '#9f7aea', label: '3 RUNS', emoji: '👏' },
      { outcome: '4', runs: 4, prob: 0.05, color: '#f6ad55', label: 'FOUR!', emoji: '🔵' },
      { outcome: '6', runs: 6, prob: 0.03, color: '#f6e05e', label: 'SIX!', emoji: '🚀' },
    ],
  },
}

const TOTAL_BALLS = 12
const TOTAL_WICKETS = 2

// Commentary lines
const COMMENTARY = {
  W: [
    'What a delivery! Clean bowled!',
    'Caught behind! The fielder takes a brilliant catch!',
    "LBW! Right in front of the stumps — that's out!",
    "He's gone! Plumb in front, no review needed!",
  ],
  '0': ['Dot ball! The batsman plays and misses.', 'Blocked solidly, no run offered.', 'Good length, tight line — the batsman plays it to the fielder.'],
  '1': ['Pushed to mid-on for a single.', 'Dropped into the gap, they run hard for one.', 'Safe hands from the batsman, takes a single.'],
  '2': ['Driven into the gap, they run back for two!', 'Timed beautifully, two more on the board.', 'Quick between the wickets, two runs.'],
  '3': ['Threesome! Hit hard into the outfield.', 'Running hard, they complete three runs!'],
  '4': ['FOUR! Cracked through the covers!', 'BOUNDARY! Finds the gap perfectly!', 'Gorgeous shot — races away to the fence!'],
  '6': [
    'SIX! Into the stands!',
    "MAXIMUM! That's a monster hit!",
    'Over the rope! The crowd goes wild!',
    'Huge SIX! Flat-batted over long-on!',
  ],
}

// Generate random stars once per page load
const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: Math.random() * 33,
  size: Math.random() * 2 + 1,
  delay: Math.random() * 3,
}))

function getOversBalls(ballsPlayed) {
  const overs = Math.floor(ballsPlayed / 6)
  const balls = ballsPlayed % 6
  return `${overs}.${balls}`
}

// ---------------- Components ----------------
function CricketField({ width, height }) {
  const cx = width / 2
  const cy = height * 0.58
  const rx = width * 0.44
  const ry = height * 0.38
  const inRx = rx * 0.55
  const inRy = ry * 0.55
  const pitchW = 22
  const pitchH = ry * 0.65
  const pitchX = cx - pitchW / 2
  const pitchY = cy - pitchH * 0.6

  return (
    <svg
      width={width}
      height={height}
      style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
    >
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="url(#grass)"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="3"
      />
      <ellipse
        cx={cx}
        cy={cy}
        rx={inRx}
        ry={inRy}
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <rect x={pitchX} y={pitchY} width={pitchW} height={pitchH} rx="2" fill="url(#pitch)" />
      <rect x={pitchX - 4} y={pitchY + pitchH * 0.12} width={pitchW + 8} height="2" fill="white" opacity="0.8" />
      <rect x={pitchX - 4} y={pitchY + pitchH * 0.85} width={pitchW + 8} height="2" fill="white" opacity="0.8" />
      <line x1={cx} y1={pitchY - 30} x2={cx} y2={pitchY} stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="3 4" />
      <defs>
        <radialGradient id="grass" cx="50%" cy="60%">
          <stop offset="0%" stopColor="#3a8c3a" />
          <stop offset="70%" stopColor="#2d6a2d" />
          <stop offset="100%" stopColor="#1f5c1f" />
        </radialGradient>
        <linearGradient id="pitch" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a07840" />
          <stop offset="30%" stopColor="#c8a96e" />
          <stop offset="50%" stopColor="#d4b87e" />
          <stop offset="70%" stopColor="#c8a96e" />
          <stop offset="100%" stopColor="#a07840" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function BatsmanSVG({ swinging, style }) {
  const color = style === 'aggressive' ? '#e53e3e' : '#48bb78'
  const rot = swinging ? -45 : 10

  return (
    <svg width="60" height="100" viewBox="0 0 60 100" className="batsman-svg">
      <ellipse cx="30" cy="22" rx="14" ry="12" fill={color} stroke="#333" strokeWidth="1.5" />
      <rect x="16" y="28" width="28" height="5" rx="2" fill={color} stroke="#333" strokeWidth="1" />
      <rect x="18" y="30" width="10" height="8" rx="1" fill="rgba(255,255,255,0.15)" />

      <rect x="18" y="34" width="24" height="28" rx="4" fill={color} stroke="#333" strokeWidth="1.5" />
      <rect x="20" y="60" width="9" height="28" rx="3" fill="#f0f0f0" stroke="#ccc" strokeWidth="1" />
      <rect x="31" y="60" width="9" height="28" rx="3" fill="#f0f0f0" stroke="#ccc" strokeWidth="1" />

      <ellipse cx="24" cy="88" rx="8" ry="5" fill="#333" />
      <ellipse cx="36" cy="88" rx="8" ry="5" fill="#333" />

      <g transform={`rotate(${rot}, 40, 50)`}>
        <line x1="38" y1="34" x2="52" y2="70" stroke="#8b4513" strokeWidth="4" strokeLinecap="round" />
        <rect x="48" y="62" width="8" height="26" rx="3" fill="#a0522d" stroke="#6b3410" strokeWidth="1" />
      </g>

      <line x1="18" y1="36" x2="8" y2="56" stroke={color} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

function BowlerSVG() {
  return (
    <svg width="44" height="80" viewBox="0 0 44 80" style={{ filter: 'drop-shadow(1px 3px 4px rgba(0,0,0,0.5))' }}>
      <ellipse cx="22" cy="14" rx="10" ry="9" fill="#1a5c8c" stroke="#333" strokeWidth="1.5" />
      <rect x="12" y="22" width="20" height="22" rx="3" fill="#1a5c8c" stroke="#333" strokeWidth="1.5" />
      <rect x="14" y="42" width="7" height="22" rx="3" fill="#f0f0f0" stroke="#ccc" strokeWidth="1" />
      <rect x="23" y="42" width="7" height="22" rx="3" fill="#f0f0f0" stroke="#ccc" strokeWidth="1" />
      <ellipse cx="17" cy="64" rx="6" ry="4" fill="#333" />
      <ellipse cx="27" cy="64" rx="6" ry="4" fill="#333" />
      <line x1="12" y1="24" x2="0" y2="40" stroke="#1a5c8c" strokeWidth="5" strokeLinecap="round" />
      <line x1="32" y1="24" x2="44" y2="10" stroke="#1a5c8c" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

function Stumps({ isOut, side }) {
  return (
    <div className={`stumps-group${isOut ? ' out' : ''}`} style={{ position: 'relative' }}>
      {[0, 1, 2].map((i) => (
        <div key={i} className="stump" style={{ height: side === 'bat' ? 40 : 36, animationDelay: `${i * 0.05}s` }} />
      ))}
      <div className="bail" style={{ left: 2, width: side === 'bat' ? 20 : 18 }} />
      <div className="bail" style={{ left: side === 'bat' ? 8 : 7, width: side === 'bat' ? 12 : 11 }} />
    </div>
  )
}

function PowerBar({ segments, sliderPos, onClick, disabled }) {
  return (
    <div>
      <div className="powerbar-label">
        <span>Power Bar</span>
        <span>{(sliderPos * 100).toFixed(0)}%</span>
      </div>

      <div
        className="powerbar-container"
        onClick={disabled ? undefined : onClick}
      >
        <div className="powerbar-segments">
          {segments.map((seg, i) => (
            <div
              key={i}
              className="pb-segment"
              style={{ width: `${seg.prob * 100}%`, background: seg.color, opacity: disabled ? 0.6 : 1 }}
            >
              {seg.prob >= 0.08 ? seg.label : ''}
            </div>
          ))}
        </div>

        <div className="pb-slider" style={{ left: `${sliderPos * 100}%` }} />
      </div>

      <div className="pb-legend">
        {segments.map((seg, i) => (
          <div key={i} className="pb-legend-item">
            <div className="pb-legend-dot" style={{ background: seg.color }} />
            {seg.label} ({(seg.prob * 100).toFixed(0)}%)
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------- Main Game ----------------
function CricketGame() {
  const [style, setStyle] = useState('aggressive')
  const [runs, setRuns] = useState(0)
  const [wickets, setWickets] = useState(0)
  const [ballsPlayed, setBallsPlayed] = useState(0)
  const [sliderPos, setSliderPos] = useState(0)
  // idle | bowling | ready | animating | result | gameover
  const [phase, setPhase] = useState('idle')
  const [resultData, setResultData] = useState(null)
  const [ballPos, setBallPos] = useState({ x: 50, y: 25 })
  const [swinging, setSwinging] = useState(false)
  const [commentary, setCommentary] = useState('')
  const [showCommentary, setShowCommentary] = useState(false)
  const [stumpsOut, setStumpsOut] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [gameOverReason, setGameOverReason] = useState('')

  const sliderRef = useRef(0)
  const dirRef = useRef(1)
  const animFrameRef = useRef(null)
  const phaseRef = useRef('idle')

  const segs = BATTING_STYLES[style].segments

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  // Slider animation
  useEffect(() => {
    if (phase !== 'ready') {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      return
    }

    const speed = 0.008
    let pos = sliderRef.current
    let dir = dirRef.current

    const animate = () => {
      pos += speed * dir
      if (pos >= 1) {
        pos = 1
        dir = -1
      }
      if (pos <= 0) {
        pos = 0
        dir = 1
      }
      sliderRef.current = pos
      dirRef.current = dir
      setSliderPos(pos)

      if (phaseRef.current === 'ready') animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [phase])

  // Start a ball: bowling animation
  const startBall = useCallback(() => {
    if (phase !== 'idle') return
    setPhase('bowling')
    setShowResult(false)
    setShowCommentary(false)
    setStumpsOut(false)

    // Ball travels from bowler end (top) to batsman (bottom)
    let progress = 0
    const startY = 22
    const endY = 68
    const startX = 50

    const bAnim = setInterval(() => {
      progress += 0.04
      setBallPos({ x: startX, y: startY + (endY - startY) * Math.min(progress, 1) })
      if (progress >= 1) {
        clearInterval(bAnim)
        setPhase('ready')
      }
    }, 16)
  }, [phase])

  // Handle shot
  const playShot = useCallback(() => {
    if (phase !== 'ready') return

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    setPhase('animating')

    const pos = sliderRef.current

    // Determine outcome from position
    let cumulative = 0
    let chosen = segs[segs.length - 1]
    for (const seg of segs) {
      cumulative += seg.prob
      if (pos <= cumulative) {
        chosen = seg
        break
      }
    }

    // Bat swing animation
    setSwinging(true)

    // Ball hit animation
    const hitDir = chosen.outcome === 'W' ? 0 : Math.random() > 0.5 ? 1 : -1
    let bp = 0
    const ballAnim = setInterval(() => {
      bp += 0.05
      if (chosen.outcome === 'W') {
        setBallPos((prev) => ({ x: prev.x, y: prev.y + 2 }))
      } else {
        setBallPos((prev) => ({
          x: prev.x + hitDir * chosen.runs * 1.5,
          y: prev.y - chosen.runs * 2,
        }))
      }
      if (bp >= 1) clearInterval(ballAnim)
    }, 20)

    if (chosen.outcome === 'W') setStumpsOut(true)

    setTimeout(() => {
      setSwinging(false)

      // Update state
      const newRuns = chosen.outcome !== 'W' ? runs + chosen.runs : runs
      const newWickets = chosen.outcome === 'W' ? wickets + 1 : wickets
      const newBalls = ballsPlayed + 1

      setRuns(newRuns)
      setWickets(newWickets)
      setBallsPlayed(newBalls)

      // Commentary
      const pool = COMMENTARY[chosen.outcome] || COMMENTARY['0']
      const c = pool[Math.floor(Math.random() * pool.length)]
      setCommentary(c)
      setShowCommentary(true)

      // Show result
      setResultData(chosen)
      setShowResult(true)
      setPhase('result')

      // Check game over
      const over = newWickets >= TOTAL_WICKETS || newBalls >= TOTAL_BALLS
      if (over) {
        setTimeout(() => {
          setShowResult(false)
          setShowCommentary(false)
          setGameOverReason(newWickets >= TOTAL_WICKETS ? 'All Out!' : 'Innings Complete!')
          setGameOver(true)
          setPhase('gameover')
        }, 2000)
      } else {
        setTimeout(() => {
          setShowResult(false)
          setShowCommentary(false)
          setBallPos({ x: 50, y: 25 })
          setPhase('idle')
        }, 2000)
      }
    }, 600)
  }, [phase, runs, wickets, ballsPlayed, segs])

  // Restart
  const restart = useCallback(() => {
    setRuns(0)
    setWickets(0)
    setBallsPlayed(0)
    setPhase('idle')
    setResultData(null)
    setShowResult(false)
    setGameOver(false)
    setStumpsOut(false)
    setShowCommentary(false)
    setBallPos({ x: 50, y: 25 })
    sliderRef.current = 0
    setSliderPos(0)
  }, [])

  // Dimensions
  const [dim, setDim] = useState(() => {
    if (typeof window === 'undefined') return { w: 1000, h: 700 }
    return { w: window.innerWidth, h: window.innerHeight }
  })

  useEffect(() => {
    const onResize = () => setDim({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const { w, h } = dim
  const cx = w / 2
  const pitchY = h * 0.58
  const batY = pitchY + 10
  const bowlerY = pitchY - h * 0.22

  const ballPx = {
    x: cx + (ballPos.x - 50) * w * 0.01,
    y: (h * ballPos.y) / 100,
  }

  const isPlaying = phase !== 'idle' && phase !== 'gameover'

  const resultColor = resultData
    ? resultData.outcome === 'W'
      ? '#fc8181'
      : resultData.runs >= 4
        ? '#f6e05e'
        : '#68d391'
    : 'white'

  return (
    <div className="game-canvas">
      {/* Stars */}
      {STARS.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {/* Floodlights */}
      {[8, 92].map((x, i) => (
        <div key={i} className="floodlight" style={{ left: `${x}%`, height: h * 0.12 }} />
      ))}

      <CricketField width={w} height={h} />

      {/* Bowler */}
      <div style={{ position: 'absolute', left: cx - 22, top: bowlerY - 40, pointerEvents: 'none' }}>
        <BowlerSVG />
      </div>

      {/* Bat-end stumps */}
      <div style={{ position: 'absolute', left: cx - 12, top: batY - 2 }}>
        <Stumps isOut={stumpsOut} side="bat" />
      </div>

      {/* Bowler-end stumps */}
      <div style={{ position: 'absolute', left: cx - 10, top: bowlerY - 2 }}>
        <Stumps isOut={false} side="bowl" />
      </div>

      {/* Batsman */}
      <div className="batsman-wrapper" style={{ position: 'absolute', left: cx + 10, top: batY - 60, pointerEvents: 'none' }}>
        <BatsmanSVG swinging={swinging} style={style} />
      </div>

      {/* Ball */}
      <div
        className="ball"
        style={{
          left: ballPx.x - 9,
          top: ballPx.y - 9,
          opacity: isPlaying || phase === 'result' ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />

      {/* Scoreboard */}
      <div className="scoreboard">
        <div className="score-item">
          <span className="score-label">Runs</span>
          <span className="score-value runs">{runs}</span>
        </div>
        <div className="score-divider" />
        <div className="score-item">
          <span className="score-label">Wickets</span>
          <span className="score-value wickets">
            {wickets}/{TOTAL_WICKETS}
          </span>
        </div>
        <div className="score-divider" />
        <div className="score-item">
          <span className="score-label">Overs</span>
          <span className="score-value overs">{getOversBalls(ballsPlayed)}</span>
        </div>
        <div className="score-divider" />
        <div className="score-item">
          <span className="score-label">Balls Left</span>
          <span className="score-value" style={{ color: '#b794f4' }}>
            {TOTAL_BALLS - ballsPlayed}
          </span>
        </div>
      </div>

      {/* Commentary */}
      <div className={`commentary-box${showCommentary ? ' show' : ''}`}>🎙️ {commentary}</div>

      {/* Result popup */}
      <div className={`result-popup${showResult ? ' show' : ''}`}>
        <div className="result-main" style={{ color: resultColor }}>
          {resultData
            ? resultData.outcome === 'W'
              ? 'OUT!'
              : resultData.runs === 6
                ? 'SIX!'
                : resultData.runs === 4
                  ? 'FOUR!'
                  : `${resultData.runs} RUN${resultData.runs !== 1 ? 'S' : ''}`
            : ''}
        </div>
        {resultData && <div className="result-sub">{resultData.emoji} {resultData.label}</div>}
      </div>

      {/* Controls panel */}
      {!gameOver && (
        <div className="controls-panel">
          <div className="style-selector">
            {Object.entries(BATTING_STYLES).map(([key, val]) => (
              <button
                key={key}
                className={`style-btn${style === key ? ' active-' + key : ''}`}
                onClick={() => phase === 'idle' && setStyle(key)}
                disabled={phase !== 'idle'}
              >
                <span className="style-icon">{val.icon}</span>
                {val.label}
              </button>
            ))}
          </div>

          <PowerBar segments={segs} sliderPos={sliderPos} onClick={playShot} disabled={phase !== 'ready'} />

          {phase === 'idle' && (
            <button className="play-btn" onClick={startBall}>
              ▶ Deliver Ball
            </button>
          )}

          {phase === 'bowling' && (
            <button className="play-btn" disabled>
              🏏 Ball in flight...
            </button>
          )}

          {phase === 'ready' && (
            <button className="play-btn" onClick={playShot}>
              ⚡ Play Shot!
            </button>
          )}

          {(phase === 'animating' || phase === 'result') && (
            <button className="play-btn" disabled>
              {resultData ? (resultData.outcome === 'W' ? '💀 Wicket!' : `+${resultData.runs} Runs`) : '...'}
            </button>
          )}
        </div>
      )}

      {/* Game Over */}
      <div className={`game-over-screen${gameOver ? ' show' : ''}`}>
        <div className="go-title">INNINGS OVER</div>
        <div className="go-reason">{gameOverReason}</div>

        <div className="go-stats">
          <div className="go-stat">
            <div className="go-stat-val" style={{ color: '#68d391' }}>
              {runs}
            </div>
            <div className="go-stat-lbl">Runs Scored</div>
          </div>
          <div className="go-stat">
            <div className="go-stat-val" style={{ color: '#fc8181' }}>
              {wickets}
            </div>
            <div className="go-stat-lbl">Wickets Lost</div>
          </div>
          <div className="go-stat">
            <div className="go-stat-val" style={{ color: '#63b3ed' }}>
              {getOversBalls(ballsPlayed)}
            </div>
            <div className="go-stat-lbl">Overs</div>
          </div>
        </div>

        <button className="restart-btn" onClick={restart}>
          ↺ Play Again
        </button>
      </div>
    </div>
  )
}

export default function App() {
  return <CricketGame />
}

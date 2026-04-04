import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Play, ChevronRight, Clock, CheckCircle2, Flame, RotateCcw, Volume2, VolumeX, Pause } from 'lucide-react'
import '../styles/activityGuide.css'

// ─── BREATHING ENGINE ────────────────────────────────────────────
function BreathingEngine({ onComplete }) {
  const [phase, setPhase] = useState('idle') // idle | inhale | hold | exhale
  const [cycle, setCycle] = useState(0)
  const [totalCycles] = useState(3)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const audioCtxRef = useRef(null)
  const oscRef = useRef(null)
  const gainRef = useRef(null)

  const PHASES = [
    { name: 'inhale', duration: 4, label: 'Inhale deeply...', color: '#86efac' },
    { name: 'hold',   duration: 7, label: 'Hold gently...',   color: '#fbbf24' },
    { name: 'exhale', duration: 8, label: 'Exhale slowly...', color: '#93c5fd' },
  ]

  const startSound = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 174 // Solfeggio healing frequency
      gain.gain.value = 0
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      audioCtxRef.current = ctx
      oscRef.current = osc
      gainRef.current = gain
    } catch(e) { console.log('Audio not available') }
  }, [])

  const stopSound = useCallback(() => {
    try {
      if (oscRef.current) oscRef.current.stop()
      if (audioCtxRef.current) audioCtxRef.current.close()
    } catch(e) {}
    audioCtxRef.current = null
    oscRef.current = null
    gainRef.current = null
  }, [])

  useEffect(() => { return () => stopSound() }, [stopSound])

  useEffect(() => {
    if (!started) return
    
    let phaseIdx = 0
    let timer = 0
    let currentCycle = 0

    const runPhase = () => {
      if (currentCycle >= totalCycles) {
        onComplete()
        return
      }
      const p = PHASES[phaseIdx]
      setPhase(p.name)
      setSeconds(p.duration)

      // Sound modulation
      if (gainRef.current) {
        const vol = p.name === 'inhale' ? 0.08 : p.name === 'hold' ? 0.05 : 0.02
        gainRef.current.gain.linearRampToValueAtTime(vol, audioCtxRef.current.currentTime + 0.5)
      }

      let remaining = p.duration
      timer = setInterval(() => {
        remaining--
        setSeconds(remaining)
        if (remaining <= 0) {
          clearInterval(timer)
          phaseIdx++
          if (phaseIdx >= PHASES.length) {
            phaseIdx = 0
            currentCycle++
            setCycle(currentCycle)
          }
          runPhase()
        }
      }, 1000)
    }

    runPhase()
    return () => clearInterval(timer)
  }, [started, totalCycles, onComplete])

  const handleStart = () => {
    setStarted(true)
    setCycle(0)
    if (soundOn) startSound()
  }

  const toggleSound = () => {
    if (soundOn) {
      stopSound()
      setSoundOn(false)
    } else {
      startSound()
      setSoundOn(true)
    }
  }

  if (!started) {
    return (
      <div className="ag-engine-center">
        <motion.div
          className="ag-breath-circle ag-breath-idle"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <h3 className="ag-instruction">Follow the circle's rhythm to calm your body</h3>
        <p className="ag-sub-instruction">{totalCycles} cycles · ~1 minute</p>
        <div className="ag-controls">
          <button className="ag-sound-toggle" onClick={() => setSoundOn(!soundOn)}>
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{soundOn ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>
        <motion.button
          className="ag-start-btn"
          onClick={handleStart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Play size={20} /> Begin Breathing
        </motion.button>
      </div>
    )
  }

  const currentPhase = PHASES.find(p => p.name === phase)
  const circleClass = `ag-breath-circle ag-breath-${phase}`

  return (
    <div className="ag-engine-center">
      <div className="ag-sound-corner">
        <button className="ag-sound-toggle-small" onClick={toggleSound}>
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>
      
      <motion.div
        className={circleClass}
        key={phase}
        style={{ borderColor: currentPhase?.color }}
      />
      
      <motion.h2
        className="ag-phase-label"
        key={`label-${phase}-${cycle}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ color: currentPhase?.color }}
      >
        {currentPhase?.label}
      </motion.h2>
      
      <div className="ag-timer-display">{seconds}s</div>
      <div className="ag-cycle-counter">Cycle {Math.min(cycle + 1, totalCycles)} of {totalCycles}</div>
      
      <div className="ag-progress-dots">
        {Array.from({ length: totalCycles }).map((_, i) => (
          <div key={i} className={`ag-dot ${i < cycle ? 'ag-dot-done' : i === cycle ? 'ag-dot-active' : ''}`} />
        ))}
      </div>
    </div>
  )
}

// ─── GROUNDING ENGINE ────────────────────────────────────────────
function GroundingEngine({ onComplete }) {
  const STEPS = [
    { count: 5, sense: 'see', emoji: '👁️', prompt: 'Name 5 things you can see', color: '#86efac' },
    { count: 4, sense: 'touch', emoji: '✋', prompt: 'Name 4 things you can touch', color: '#93c5fd' },
    { count: 3, sense: 'hear', emoji: '👂', prompt: 'Name 3 things you can hear', color: '#c4b5fd' },
    { count: 2, sense: 'smell', emoji: '👃', prompt: 'Name 2 things you can smell', color: '#fbbf24' },
    { count: 1, sense: 'taste', emoji: '👅', prompt: 'Name 1 thing you can taste', color: '#f9a8d4' },
  ]

  const [stepIdx, setStepIdx] = useState(0)
  const [inputs, setInputs] = useState([])
  const [started, setStarted] = useState(false)
  const inputRefs = useRef([])

  useEffect(() => {
    if (started && stepIdx < STEPS.length) {
      setInputs(Array(STEPS[stepIdx].count).fill(''))
    }
  }, [stepIdx, started])

  useEffect(() => {
    if (started && inputRefs.current[0]) {
      setTimeout(() => inputRefs.current[0]?.focus(), 300)
    }
  }, [stepIdx, started])

  const handleInput = (idx, val) => {
    const updated = [...inputs]
    updated[idx] = val
    setInputs(updated)
  }

  const handleNext = () => {
    if (stepIdx + 1 >= STEPS.length) {
      onComplete()
    } else {
      setStepIdx(stepIdx + 1)
    }
  }

  const filledCount = inputs.filter(v => v.trim().length > 0).length
  const step = STEPS[stepIdx]
  const progress = ((stepIdx) / STEPS.length) * 100

  if (!started) {
    return (
      <div className="ag-engine-center">
        <div className="ag-grounding-preview">
          {STEPS.map((s, i) => (
            <motion.div
              key={i}
              className="ag-grounding-step-preview"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <span className="ag-step-emoji">{s.emoji}</span>
              <span className="ag-step-text">{s.count} things you can {s.sense}</span>
            </motion.div>
          ))}
        </div>
        <motion.button
          className="ag-start-btn"
          onClick={() => setStarted(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Play size={20} /> Start Grounding
        </motion.button>
      </div>
    )
  }

  return (
    <div className="ag-engine-center">
      <div className="ag-progress-bar-wrap">
        <motion.div
          className="ag-progress-bar-fill"
          animate={{ width: `${progress}%` }}
          style={{ background: step.color }}
        />
      </div>

      <motion.div
        key={stepIdx}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -30 }}
        className="ag-grounding-active"
      >
        <div className="ag-grounding-emoji-big">{step.emoji}</div>
        <h3 className="ag-instruction" style={{ color: step.color }}>{step.prompt}</h3>
        
        <div className="ag-input-grid">
          {inputs.map((val, i) => (
            <motion.input
              key={`${stepIdx}-${i}`}
              ref={el => inputRefs.current[i] = el}
              className="ag-grounding-input"
              placeholder={`${step.sense} #${i + 1}...`}
              value={val}
              onChange={e => handleInput(i, e.target.value)}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onKeyDown={e => {
                if (e.key === 'Enter' && i < inputs.length - 1) {
                  inputRefs.current[i + 1]?.focus()
                } else if (e.key === 'Enter' && i === inputs.length - 1 && filledCount >= 1) {
                  handleNext()
                }
              }}
            />
          ))}
        </div>

        <div className="ag-step-footer">
          <span className="ag-step-counter">Step {stepIdx + 1} of {STEPS.length}</span>
          <motion.button
            className="ag-next-btn"
            onClick={handleNext}
            disabled={filledCount < 1}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {stepIdx + 1 >= STEPS.length ? 'Complete' : 'Next'} <ChevronRight size={18} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── REST TIMER ENGINE ───────────────────────────────────────────
function RestTimerEngine({ onComplete }) {
  const DURATIONS = [5, 10, 15]
  const [selectedMins, setSelectedMins] = useState(null)
  const [remaining, setRemaining] = useState(0)
  const [running, setRunning] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const audioCtxRef = useRef(null)
  const noiseRef = useRef(null)

  const startAmbient = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const bufferSize = 2 * ctx.sampleRate
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const output = buffer.getChannelData(0)
      
      // Brown noise (rain-like)
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        output[i] = (lastOut + (0.02 * white)) / 1.02
        lastOut = output[i]
        output[i] *= 3.5
      }
      
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      const gain = ctx.createGain()
      gain.gain.value = 0.15
      source.connect(gain)
      gain.connect(ctx.destination)
      source.start()
      
      audioCtxRef.current = ctx
      noiseRef.current = source
    } catch(e) { console.log('Audio not available') }
  }, [])

  const stopAmbient = useCallback(() => {
    try {
      if (noiseRef.current) noiseRef.current.stop()
      if (audioCtxRef.current) audioCtxRef.current.close()
    } catch(e) {}
    audioCtxRef.current = null
    noiseRef.current = null
  }, [])

  useEffect(() => { return () => stopAmbient() }, [stopAmbient])

  useEffect(() => {
    if (!running || remaining <= 0) return
    const timer = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          setRunning(false)
          stopAmbient()
          onComplete()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running, onComplete, stopAmbient])

  const startRest = (mins) => {
    setSelectedMins(mins)
    setRemaining(mins * 60)
    setRunning(true)
    if (soundOn) startAmbient()
  }

  const togglePause = () => {
    setRunning(!running)
  }

  const toggleSound = () => {
    if (soundOn) {
      stopAmbient()
      setSoundOn(false)
    } else {
      if (running) startAmbient()
      setSoundOn(true)
    }
  }

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  if (!selectedMins) {
    return (
      <div className="ag-engine-center">
        <div className="ag-rest-icon">🛌</div>
        <h3 className="ag-instruction">Choose your rest duration</h3>
        <p className="ag-sub-instruction">Find a comfortable spot, then begin</p>
        <div className="ag-duration-picker">
          {DURATIONS.map(d => (
            <motion.button
              key={d}
              className="ag-duration-btn"
              onClick={() => startRest(d)}
              whileHover={{ scale: 1.1, y: -5 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="ag-dur-num">{d}</span>
              <span className="ag-dur-label">min</span>
            </motion.button>
          ))}
        </div>
        <div className="ag-controls">
          <button className="ag-sound-toggle" onClick={() => setSoundOn(!soundOn)}>
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{soundOn ? 'Rain sounds on' : 'Rain sounds off'}</span>
          </button>
        </div>
      </div>
    )
  }

  const total = selectedMins * 60
  const progress = ((total - remaining) / total) * 100
  const circumference = 2 * Math.PI * 120

  return (
    <div className="ag-engine-center">
      <div className="ag-rest-timer-wrap">
        <svg className="ag-timer-ring" viewBox="0 0 260 260">
          <circle cx="130" cy="130" r="120" className="ag-ring-bg" />
          <motion.circle
            cx="130" cy="130" r="120"
            className="ag-ring-fill"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: circumference * (1 - progress / 100) }}
            transition={{ duration: 1 }}
          />
        </svg>
        <div className="ag-timer-center-text">
          <div className="ag-timer-big">{formatTime(remaining)}</div>
          <div className="ag-timer-small">remaining</div>
        </div>
      </div>

      <div className="ag-rest-controls">
        <motion.button
          className="ag-control-btn"
          onClick={togglePause}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {running ? <Pause size={22} /> : <Play size={22} />}
        </motion.button>
        <motion.button
          className="ag-control-btn"
          onClick={toggleSound}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {soundOn ? <Volume2 size={22} /> : <VolumeX size={22} />}
        </motion.button>
      </div>
      <p className="ag-rest-hint">Relax. You deserve this moment.</p>
    </div>
  )
}

// ─── MINDFUL SIP ENGINE ──────────────────────────────────────────
function MindfulSipEngine({ onComplete }) {
  const PROMPTS = [
    { text: 'Hold your cup gently with both hands...', emoji: '🫶', bg: '#fef3c7' },
    { text: 'Feel the warmth between your palms...', emoji: '🤲', bg: '#fce7f3' },
    { text: 'Take a slow, mindful sip...', emoji: '☕', bg: '#dbeafe' },
    { text: 'Notice the flavor on your tongue...', emoji: '👅', bg: '#ede9fe' },
    { text: 'Feel the warmth spreading inside you...', emoji: '🫁', bg: '#d1fae5' },
    { text: 'Take another sip if you\'d like...', emoji: '🍵', bg: '#fef3c7' },
    { text: 'You are here. You are present. Be at ease.', emoji: '🌿', bg: '#ecfdf5' },
  ]

  const [promptIdx, setPromptIdx] = useState(-1) // -1 = intro
  const [canAdvance, setCanAdvance] = useState(false)

  useEffect(() => {
    if (promptIdx < 0) return
    setCanAdvance(false)
    const timer = setTimeout(() => setCanAdvance(true), 2000)
    return () => clearTimeout(timer)
  }, [promptIdx])

  const advance = () => {
    if (promptIdx + 1 >= PROMPTS.length) {
      onComplete()
    } else {
      setPromptIdx(promptIdx + 1)
    }
  }

  if (promptIdx < 0) {
    return (
      <div className="ag-engine-center">
        <div className="ag-sip-cup">🍵</div>
        <h3 className="ag-instruction">Prepare a warm drink and find a quiet spot</h3>
        <p className="ag-sub-instruction">This is a gentle, tap-to-continue experience</p>
        <motion.button
          className="ag-start-btn"
          onClick={() => setPromptIdx(0)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Play size={20} /> I'm Ready
        </motion.button>
      </div>
    )
  }

  const prompt = PROMPTS[promptIdx]
  const progress = ((promptIdx + 1) / PROMPTS.length) * 100

  return (
    <motion.div
      className="ag-engine-center ag-sip-active"
      key={promptIdx}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, backgroundColor: prompt.bg }}
      transition={{ duration: 1.5 }}
    >
      <div className="ag-progress-bar-wrap">
        <motion.div
          className="ag-progress-bar-fill"
          animate={{ width: `${progress}%` }}
          style={{ background: '#86efac' }}
        />
      </div>

      <motion.div
        className="ag-sip-emoji"
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        {prompt.emoji}
      </motion.div>

      <motion.h2
        className="ag-sip-text"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        {prompt.text}
      </motion.h2>

      <AnimatePresence>
        {canAdvance && (
          <motion.button
            className="ag-tap-btn"
            onClick={advance}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {promptIdx + 1 >= PROMPTS.length ? 'Complete' : 'Continue'} <ChevronRight size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      <div className="ag-sip-counter">{promptIdx + 1} / {PROMPTS.length}</div>
    </motion.div>
  )
}

// ─── GENERIC ENGINE ──────────────────────────────────────────────
function GenericEngine({ activity, onComplete }) {
  const [started, setStarted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [tipIdx, setTipIdx] = useState(0)

  const parseDuration = (timeStr) => {
    const match = timeStr.match(/(\d+)/)
    return match ? parseInt(match[1]) * 60 : 300
  }
  const totalSec = parseDuration(activity.time)

  const TIPS = [
    'Focus on the present moment.',
    'Take it one step at a time.',
    'There is no wrong way to do this.',
    'Notice how your body feels.',
    'Be kind to yourself.',
    'You are making progress.',
  ]

  useEffect(() => {
    if (!started) return
    const timer = setInterval(() => {
      setElapsed(prev => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [started])

  useEffect(() => {
    if (!started) return
    const tipTimer = setInterval(() => {
      setTipIdx(prev => (prev + 1) % TIPS.length)
    }, 8000)
    return () => clearInterval(tipTimer)
  }, [started])

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const progress = Math.min((elapsed / totalSec) * 100, 100)
  const circumference = 2 * Math.PI * 120

  if (!started) {
    return (
      <div className="ag-engine-center">
        <div className="ag-generic-icon">{activity.icon}</div>
        <h3 className="ag-instruction">{activity.desc}</h3>
        <p className="ag-sub-instruction">Suggested duration: {activity.time}</p>
        <motion.button
          className="ag-start-btn"
          onClick={() => setStarted(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Play size={20} /> Start Activity
        </motion.button>
      </div>
    )
  }

  return (
    <div className="ag-engine-center">
      <div className="ag-rest-timer-wrap">
        <svg className="ag-timer-ring" viewBox="0 0 260 260">
          <circle cx="130" cy="130" r="120" className="ag-ring-bg" />
          <motion.circle
            cx="130" cy="130" r="120"
            className="ag-ring-fill ag-ring-green"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: circumference * (1 - progress / 100) }}
            transition={{ duration: 1 }}
          />
        </svg>
        <div className="ag-timer-center-text">
          <div className="ag-timer-big">{formatTime(elapsed)}</div>
          <div className="ag-timer-small">of {activity.time}</div>
        </div>
      </div>

      <motion.p
        className="ag-generic-tip"
        key={tipIdx}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
      >
        💡 {TIPS[tipIdx]}
      </motion.p>

      <motion.button
        className="ag-done-btn"
        onClick={onComplete}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <CheckCircle2 size={20} /> I'm Done
      </motion.button>
    </div>
  )
}

// ─── COMPLETION SCREEN ───────────────────────────────────────────
function CompletionScreen({ activity, timeSpent, onClose }) {
  const [reflection, setReflection] = useState('')

  return (
    <motion.div
      className="ag-completion"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      <motion.div
        className="ag-completion-icon"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
      >
        🌿
      </motion.div>

      <motion.h2
        className="ag-completion-title"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        Well done!
      </motion.h2>

      <motion.p
        className="ag-completion-sub"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        You completed <strong>{activity.title}</strong>
      </motion.p>

      {timeSpent > 0 && (
        <motion.div
          className="ag-completion-stat"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Clock size={16} /> {Math.ceil(timeSpent / 60)} min spent
        </motion.div>
      )}

      <motion.div
        className="ag-reflection-wrap"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <p className="ag-reflection-label">How do you feel now? (optional)</p>
        <textarea
          className="ag-reflection-input"
          placeholder="A word, a thought, anything..."
          value={reflection}
          onChange={e => setReflection(e.target.value)}
          rows={2}
        />
      </motion.div>

      <motion.button
        className="ag-return-btn"
        onClick={() => onClose(reflection)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Return to Dashboard <ChevronRight size={18} />
      </motion.button>

      <motion.div 
        className="mt-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <p className="text-gray-500 text-sm mb-2">Still feeling overwhelmed?</p>
        <Link to="/doctors" className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl transition-colors">
          Talk to a professional
        </Link>
      </motion.div>
    </motion.div>
  )
}

// ─── MAIN ORCHESTRATOR ───────────────────────────────────────────
export default function ActivityGuide({ activity, onClose, onComplete }) {
  const [phase, setPhase] = useState('active') // active | complete
  const [startTime] = useState(Date.now())

  const handleEngineComplete = () => {
    setPhase('complete')
  }

  const handleFinalClose = (reflection) => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000)
    // Save to activity history
    const historyKey = 'bw_activity_history'
    const today = new Date().toISOString().split('T')[0]
    let history = []
    try { history = JSON.parse(localStorage.getItem(historyKey) || '[]') } catch(e) {}
    
    const todayEntry = history.find(h => h.date === today)
    if (todayEntry) {
      if (!todayEntry.completed.includes(activity.title)) {
        todayEntry.completed.push(activity.title)
      }
      if (reflection) todayEntry.reflections = [...(todayEntry.reflections || []), { activity: activity.title, text: reflection }]
      todayEntry.totalTime = (todayEntry.totalTime || 0) + timeSpent
    } else {
      history.push({
        date: today,
        completed: [activity.title],
        reflections: reflection ? [{ activity: activity.title, text: reflection }] : [],
        totalTime: timeSpent
      })
    }
    localStorage.setItem(historyKey, JSON.stringify(history))

    // Update streak
    updateStreak()

    onComplete(activity.title)
    onClose()
  }

  const updateStreak = () => {
    const today = new Date().toISOString().split('T')[0]
    const lastActive = localStorage.getItem('bw_last_active_date')
    let streak = parseInt(localStorage.getItem('bw_streak_count') || '0')

    if (lastActive === today) {
      // Already active today, keep streak
    } else {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      if (lastActive === yesterday) {
        streak++
      } else {
        streak = 1
      }
    }

    localStorage.setItem('bw_streak_count', streak.toString())
    localStorage.setItem('bw_last_active_date', today)
  }

  const renderEngine = () => {
    const title = activity.title.toLowerCase()
    
    if (title.includes('breathing') || title.includes('4-7-8')) {
      return <BreathingEngine onComplete={handleEngineComplete} />
    }
    if (title.includes('grounding') || title.includes('5-4-3-2-1')) {
      return <GroundingEngine onComplete={handleEngineComplete} />
    }
    if (title.includes('warm rest') || title.includes('rest')) {
      return <RestTimerEngine onComplete={handleEngineComplete} />
    }
    if (title.includes('mindful sip') || title.includes('sip')) {
      return <MindfulSipEngine onComplete={handleEngineComplete} />
    }
    
    return <GenericEngine activity={activity} onComplete={handleEngineComplete} />
  }

  const timeSpent = Math.floor((Date.now() - startTime) / 1000)

  return (
    <AnimatePresence>
      <motion.div
        className="ag-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="ag-container"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        >
          {/* Header */}
          <div className="ag-header">
            <div>
              <h1 className="ag-title">{activity.icon} {activity.title}</h1>
              <span className="ag-category-badge">{activity.category}</span>
            </div>
            <motion.button
              className="ag-close-btn"
              onClick={onClose}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
            >
              <X size={24} />
            </motion.button>
          </div>

          {/* Engine or Completion */}
          <div className="ag-body">
            {phase === 'active' ? renderEngine() : (
              <CompletionScreen
                activity={activity}
                timeSpent={timeSpent}
                onClose={handleFinalClose}
              />
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

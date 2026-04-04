// Browser Notification Reminders for Wellness Activities

const REMINDERS = [
  { text: 'Take 2 minutes to breathe deeply 🫁', delay: 30 },
  { text: 'A short walk can lift your mood 🚶', delay: 60 },
  { text: 'How are you feeling right now? Check in with yourself 💚', delay: 90 },
  { text: 'Remember: small steps count. You\'re doing great 🌿', delay: 120 },
]

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function scheduleReminder(minutesFromNow, message) {
  if (Notification.permission !== 'granted') return null
  
  const timeoutId = setTimeout(() => {
    try {
      new Notification('Bloodwing Wellness 🌿', {
        body: message,
        icon: '/vite.svg',
        badge: '/vite.svg',
        tag: 'wellness-reminder',
        renotify: true,
        silent: false,
      })
    } catch (e) {
      console.log('Notification failed:', e)
    }
  }, minutesFromNow * 60 * 1000)
  
  return timeoutId
}

export function startDailyReminders() {
  if (Notification.permission !== 'granted') return []
  
  // Check if reminders already scheduled today
  const today = new Date().toISOString().split('T')[0]
  const lastScheduled = localStorage.getItem('bw_reminders_date')
  if (lastScheduled === today) return []
  
  localStorage.setItem('bw_reminders_date', today)
  
  const timeoutIds = REMINDERS.map(r => scheduleReminder(r.delay, r.text))
  return timeoutIds
}

export function getNotificationStatus() {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.permission // 'granted', 'denied', or 'default'
}

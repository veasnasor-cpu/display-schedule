import { defineStore } from 'pinia'
import eventApi from '@/services/api'

// Khmer digits lookup
const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']

// Khmer days and months
const KHMER_DAYS = [
  'អាទិត្យ',
  'ចន្ទ',
  'អង្គារ',
  'ពុធ',
  'ព្រហស្បតិ៍',
  'សុក្រ',
  'សៅរ៍',
]

const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
]

export const toKhmerNumber = (num, minDigits = 0) => {
  if (num === null || num === undefined) return ''
  let str = num.toString()
  if (minDigits > 0) {
    str = str.padStart(minDigits, '0')
  }
  return str
    .split('')
    .map(ch => {
      const parsed = parseInt(ch, 10)
      return isNaN(parsed) ? ch : KHMER_DIGITS[parsed]
    })
    .join('')
}

export const useScheduleStore = defineStore('schedule', {
  state: () => ({
    schedules: [],
    loading: false,
    error: null,
    lastUpdated: null,
    currentTime: new Date(),
    autoRefreshTimer: null,
    clockTimer: null,
    autoRefreshIntervalSeconds: 30,
    isLive: true,
  }),

  getters: {
    // Current time formatted in Khmer numerals
    khmerTimeFormatted: (state) => {
      const date = state.currentTime
      let hours = date.getHours()
      const minutes = date.getMinutes()
      const seconds = date.getSeconds()
      const period = hours >= 12 ? 'រសៀល' : 'ព្រឹក'

      hours = hours % 12
      hours = hours ? hours : 12 // 0 becomes 12

      return `${toKhmerNumber(hours, 2)}:${toKhmerNumber(minutes, 2)}:${toKhmerNumber(seconds, 2)} ${period}`
    },

    // Current date formatted in formal Khmer solar calendar
    khmerDateFormatted: (state) => {
      const date = state.currentTime
      const dayName = KHMER_DAYS[date.getDay()]
      const dayOfMonth = toKhmerNumber(date.getDate(), 2)
      const monthName = KHMER_MONTHS[date.getMonth()]
      const yearKhmer = toKhmerNumber(date.getFullYear())

      return `ថ្ងៃ${dayName} ទី${dayOfMonth} ខែ${monthName} ឆ្នាំ${yearKhmer}`
    },

    // Khmer Buddhist Era / Lunar reference
    khmerLunarFormatted: (state) => {
      const date = state.currentTime
      const buddhistYear = toKhmerNumber(date.getFullYear() + 544)
      return `ត្រូវនឹងថ្ងៃទី ១១រោច ខែស្រាពណ៍ ឆ្នាំម្សាញ់ អដ្ឋស័ក ព.ស. ${buddhistYear}`
    },

    // Last updated formatted in Khmer
    lastUpdatedKhmer: (state) => {
      if (!state.lastUpdated) return ''
      const date = state.lastUpdated
      let hours = date.getHours()
      const minutes = date.getMinutes()
      const period = hours >= 12 ? 'រសៀល' : 'ព្រឹក'
      hours = hours % 12
      hours = hours ? hours : 12
      return `${toKhmerNumber(hours, 2)}:${toKhmerNumber(minutes, 2)} ${period}`
    },

    // Count of currently active ongoing meetings
    ongoingMeetingCount: (state) => {
      return state.schedules.filter(item => {
        return state.calculateMeetingStatus(item).code === 'ongoing'
      }).length
    },

    // Helper getter to calculate meeting status
    calculateMeetingStatus: (state) => (item) => {
      if (!item) {
        return { code: 'upcoming', text: 'មិនទាន់ប្រជុំ', type: 'upcoming' }
      }

      // Check if meeting is postponed or cancelled
      if (item.is_postpone == 1 || item.is_postpone === true || item.is_postpone === '1' || item.status === 'postponed') {
        return {
          code: 'postponed',
          text: 'លើកពេលប្រជុំ',
          type: 'postponed',
        }
      }

      if (item.status === 'cancelled') {
        return {
          code: 'postponed',
          text: 'បានបោះបង់',
          type: 'postponed',
        }
      }

      if (item.status === 'completed') {
        return {
          code: 'completed',
          text: 'ប្រជុំរួច',
          type: 'completed',
        }
      }

      const dateStr = item.schedule_date || item.date || (item.start_at ? item.start_at.substring(0, 10) : '')
      let timeStr = item.schedule_time || item.start_time || (item.start_at && item.start_at.length >= 16 ? item.start_at.substring(11, 19) : '')

      if (!dateStr || !timeStr) {
        return {
          code: 'upcoming',
          text: 'មិនទាន់ប្រជុំ',
          type: 'warning',
        }
      }

      try {
        const now = state.currentTime
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

        // Clean time string (strip spaces or ISO markers)
        if (timeStr.includes(' ')) timeStr = timeStr.split(' ')[1]
        if (timeStr.includes('T')) timeStr = timeStr.split('T')[1]

        // Parse start time
        const [startH, startM = 0, startS = 0] = timeStr.split(':').map(Number)
        const startTime = new Date(`${dateStr}T${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}:${String(startS).padStart(2, '0')}`)

        // Parse end time
        let endTime
        let endTimeStr = item.end_time || (item.end_at && item.end_at.length >= 16 ? item.end_at.substring(11, 19) : '')
        if (endTimeStr) {
          if (endTimeStr.includes(' ')) endTimeStr = endTimeStr.split(' ')[1]
          if (endTimeStr.includes('T')) endTimeStr = endTimeStr.split('T')[1]
          let [endH, endM = 0, endS = 0] = endTimeStr.split(':').map(Number)
          // Handle cases where end time is e.g. "00:08:00" representing 12:08 or midnight
          if (endH < startH && startH >= 10 && endH <= 2) {
            endH += 12
          }
          endTime = new Date(`${dateStr}T${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:${String(endS).padStart(2, '0')}`)
        } else {
          // Default 1 hour duration
          endTime = new Date(startTime.getTime() + 60 * 60 * 1000)
        }

        // Check if meeting is for today
        const isToday = dateStr === todayStr

        if (!isToday) {
          const itemDate = new Date(dateStr)
          if (itemDate < new Date(todayStr)) {
            return { code: 'completed', text: 'ប្រជុំរួច', type: 'completed' }
          } else {
            return { code: 'upcoming', text: 'មិនទាន់ប្រជុំ', type: 'upcoming' }
          }
        }

        // Compare with current time
        const nowTime = now.getTime()
        const startMillis = startTime.getTime()
        const endMillis = endTime.getTime()

        if (nowTime >= startMillis && nowTime <= endMillis) {
          return { code: 'ongoing', text: 'កំពុងប្រជុំ', type: 'ongoing' }
        } else if (nowTime > endMillis) {
          return { code: 'completed', text: 'ប្រជុំរួច', type: 'completed' }
        } else {
          return { code: 'upcoming', text: 'មិនទាន់ប្រជុំ', type: 'upcoming' }
        }
      } catch {
        return { code: 'upcoming', text: 'មិនទាន់ប្រជុំ', type: 'upcoming' }
      }
    },
  },

  actions: {
    // Normalize an event item from either legacy SERC schema or modern event-api
    normalizeScheduleItem(item) {
      if (!item) return {}

      // 1. Date normalization (schedule_date / date / start_at)
      const schedule_date = item.schedule_date
        || item.date
        || (item.start_at ? item.start_at.substring(0, 10) : '')

      // 2. Time normalization (schedule_time / start_time / start_at)
      let schedule_time = item.schedule_time
        || (item.start_time ? (item.start_time.length === 5 ? `${item.start_time}:00` : item.start_time) : '')
        || (item.start_at && item.start_at.length >= 16 ? item.start_at.substring(11, 19) : '')

      let end_time = item.end_time
        || (item.end_at && item.end_at.length >= 16 ? item.end_at.substring(11, 19) : '')

      if (end_time && end_time.length === 5) {
        end_time = `${end_time}:00`
      }

      // 3. Shift session (1 = morning < 12:00, 2 = afternoon >= 12:00)
      let shiff_session = item.shiff_session
      if (!shiff_session && schedule_time) {
        const hour = parseInt(schedule_time.split(':')[0], 10)
        shiff_session = hour < 12 ? 1 : 2
      }

      // 4. Leader / Chaired by
      let leader_by = item.leader_by
      if (!leader_by && Array.isArray(item.participants) && item.participants.length > 0) {
        const chair = item.participants.find(p => p.role === 'chairperson')
        const organizer = item.participants.find(p => p.role === 'organizer')
        const speaker = item.participants.find(p => p.role === 'speaker')
        const lead = chair || organizer || speaker || item.participants[0]
        if (lead) {
          leader_by = lead.display_name || lead.name || lead.person?.full_name_kh || lead.person?.name
        }
      }
      if (!leader_by && item.requester) {
        leader_by = item.requester.name
      }
      if (!leader_by && item.creator) {
        leader_by = item.creator.name
      }

      // 5. Room & Location
      let room = item.room
      let location = item.location

      if (typeof location === 'object' && location !== null) {
        room = room || location.room || location.name
        location = location.building || location.name || '-'
      }

      // 6. Postpone & Status
      const is_postpone = item.is_postpone == 1 || item.status === 'postponed' || item.status === 'cancelled'

      return {
        ...item,
        schedule_date,
        schedule_time,
        end_time,
        shiff_session: shiff_session || 1,
        leader_by: leader_by || 'មិនបានបញ្ជាក់',
        room: room || (item.get_room && item.get_room.name) || '-',
        location: typeof location === 'string' ? location : (location?.name || '-'),
        is_postpone: is_postpone ? 1 : 0,
      }
    },

    // Format 24h time string (HH:MM:SS or HH:MM) to standard 12-hour AM/PM format
    formatTimeRange(startTime, endTime) {
      const formatSingle = (timeStr) => {
        if (!timeStr) return ''
        if (timeStr.includes(' ')) timeStr = timeStr.split(' ')[1]
        if (timeStr.includes('T')) timeStr = timeStr.split('T')[1]
        const parts = timeStr.split(':').map(Number)
        let h = parts[0]
        const m = parts[1] !== undefined ? String(parts[1]).padStart(2, '0') : '00'
        const isPM = h >= 12
        let displayH = h % 12
        if (displayH === 0) displayH = 12
        const ampm = isPM ? 'PM' : 'AM'
        return `${String(displayH).padStart(2, '0')}:${m} ${ampm}`
      }

      const startFormatted = formatSingle(startTime)
      const endFormatted = formatSingle(endTime)

      if (startFormatted && endFormatted) {
        return `${startFormatted} - ${endFormatted}`
      }
      return startFormatted || endFormatted || ''
    },

    // Format YYYY-MM-DD to DD-MM-YYYY
    formatScheduleDate(dateStr) {
      if (!dateStr) return ''
      if (dateStr.includes('T')) dateStr = dateStr.split('T')[0]
      if (dateStr.includes(' ')) dateStr = dateStr.split(' ')[0]
      const parts = dateStr.split('-')
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`
      }
      return dateStr
    },

    // Fetch schedules from backend API with fallbacks
    async fetchSchedules() {
      this.loading = true
      this.error = null

      let success = false
      let rawList = []

      // 1. Try using eventApi service
      try {
        const res = await eventApi.getDisplaySchedule()
        if (res && Array.isArray(res.events)) {
          rawList = res.events
          success = true
        } else if (res && Array.isArray(res.data)) {
          rawList = res.data
          success = true
        } else if (Array.isArray(res)) {
          rawList = res
          success = true
        }
      } catch (err) {
        console.warn('getDisplaySchedule() via eventApi failed, attempting fallback candidate URLs:', err?.message || err)
      }

      // 2. Fallback candidate direct URLs
      if (!success) {
        const baseEnv = (import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000/event-api').replace(/\/+$/, '')
        const candidateUrls = [
          `${baseEnv}/display`,
          baseEnv,
          'http://127.0.0.1:8000/event-api/display',
          'http://127.0.0.1:8000/event-api',
          'http://localhost:8000/event-api/display',
        ]

        for (const url of candidateUrls) {
          try {
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 6000)

            const response = await fetch(url, {
              method: 'GET',
              headers: {
                Accept: 'application/json',
              },
              signal: controller.signal,
            })
            clearTimeout(timeoutId)

            if (response.ok) {
              const data = await response.json()
              if (data && Array.isArray(data.events)) {
                rawList = data.events
                success = true
                break
              } else if (data && Array.isArray(data.data)) {
                rawList = data.data
                success = true
                break
              } else if (Array.isArray(data)) {
                rawList = data
                success = true
                break
              }
            }
          } catch (err) {
            console.warn(`Fetch from ${url} failed:`, err?.message || err)
          }
        }
      }

      if (success) {
        this.schedules = rawList.map(item => this.normalizeScheduleItem(item))
        this.lastUpdated = new Date()
        this.isLive = true
      } else {
        this.error = 'មិនអាចទាញយកទិន្នន័យពីម៉ាស៊ីនបម្រើបានទេ (កំពុងប្រើទិន្នន័យបម្រុង)'
        this.isLive = false
        if (this.schedules.length === 0) {
          this.schedules = this.getFallbackData().map(item => this.normalizeScheduleItem(item))
        }
      }

      this.loading = false
    },

    // Start live clock ticking every second
    initClock() {
      if (this.clockTimer) clearInterval(this.clockTimer)
      this.currentTime = new Date()
      this.clockTimer = setInterval(() => {
        this.currentTime = new Date()
      }, 1000)
    },

    // Start auto-refreshing schedules
    initAutoRefresh() {
      if (this.autoRefreshTimer) clearInterval(this.autoRefreshTimer)
      this.fetchSchedules()
      this.autoRefreshTimer = setInterval(() => {
        this.fetchSchedules()
      }, this.autoRefreshIntervalSeconds * 1000)
    },

    cleanup() {
      if (this.clockTimer) clearInterval(this.clockTimer)
      if (this.autoRefreshTimer) clearInterval(this.autoRefreshTimer)
    },

    // Built-in fallback data matching SERC schema
    getFallbackData() {
      const today = new Date().toISOString().substring(0, 10)
      return [
        {
          id: 'fb-1',
          schedule_date: today,
          schedule_time: '08:30:00',
          end_time: '11:30:00',
          title: 'កិច្ចប្រជុំគណៈកម្មាធិការប្រតិបត្តិ ន.ម.ក.',
          description: 'របាយការណ៍ប្រចាំខែ និងផែនការការងារបន្ត',
          room: 'Conference Hall',
          location: 'អាជ្ញាធរសេវាហិរញ្ញវត្ថុមិនមែនធនាគារ',
          leader_by: 'ឯកឧត្តមប្រតិភូរាជរដ្ឋាភិបាល',
          shiff_session: 1,
          is_postpone: 0,
        },
        {
          id: 'fb-2',
          schedule_date: today,
          schedule_time: '09:00:00',
          end_time: '11:30:00',
          title: 'កិច្ចប្រជុំពិភាក្សាការងារផ្សព្វផ្សាយទីផ្សារមូលបត្រ',
          description: 'ការរៀបចំកម្មវិធីសិក្ខាសាលាផ្សព្វផ្សាយនៅខេត្តសៀមរាប',
          room: 'Room 3A',
          location: 'អាជ្ញាធរសេវាហិរញ្ញវត្ថុមិនមែនធនាគារ',
          leader_by: 'ឃុន គីមលៀង',
          shiff_session: 1,
          is_postpone: 0,
        },
      ]
    },
  },
})

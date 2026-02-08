import { createContext, useContext, useState, useCallback } from 'react'
import { fetchNotifications, markNotificationsRead } from '../api'

const NotificationContext = createContext()

export function useNotifications() {
  return useContext(NotificationContext)
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [toasts, setToasts] = useState([])

  const loadNotifications = useCallback(async () => {
    try {
      const data = await fetchNotifications()
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
    } catch (err) {
      console.error('Failed to load notifications', err)
    }
  }, [])

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random()
    const newToast = { ...toast, id }
    setToasts(prev => [...prev, newToast])
    // Auto-remove after 6 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 6000)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const markAllRead = useCallback(async () => {
    try {
      await markNotificationsRead('all')
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error(err)
    }
  }, [])

  const markOneRead = useCallback(async (id) => {
    try {
      await markNotificationsRead(id)
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (err) {
      console.error(err)
    }
  }, [])

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, toasts,
      loadNotifications, addToast, removeToast, markAllRead, markOneRead,
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

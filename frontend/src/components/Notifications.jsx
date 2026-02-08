import { useNotifications } from '../context/NotificationContext'
import { X, Package, Truck, Bell, CheckCheck } from 'lucide-react'

/* ── Toast Notifications (bottom-right popup) ── */
export function ToastContainer() {
  const { toasts, removeToast } = useNotifications()

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-slide-up glass-card !rounded-xl p-4 border-l-4 shadow-2xl"
          style={{
            borderLeftColor: toast.type === 'customer' ? '#00d9f5' : '#00f5a0',
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="p-2 rounded-lg flex-shrink-0"
              style={{
                background: toast.type === 'customer'
                  ? 'rgba(0,217,245,0.1)'
                  : 'rgba(0,245,160,0.1)',
              }}
            >
              {toast.type === 'customer' ? (
                <Package className="w-4 h-4 text-neon-blue" />
              ) : (
                <Truck className="w-4 h-4 text-neon-green" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white truncate">
                  {toast.title}
                </span>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-white/20 hover:text-white/60 transition-colors flex-shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-white/50 mt-1 leading-relaxed">
                {toast.message}
              </p>
              <div className="flex items-center gap-3 mt-2 text-[10px] text-white/30 font-mono">
                <span>{toast.orderId}</span>
                <span>•</span>
                <span>ETA: {toast.eta}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Notification Bell (for Navbar) ── */
export function NotificationBell({ onClick }) {
  const { unreadCount } = useNotifications()

  return (
    <button
      onClick={onClick}
      className="relative p-2 text-white/50 hover:text-white transition-colors"
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-neon-green text-navy-950 text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce-subtle">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  )
}

/* ── Notification Panel (dropdown) ── */
export function NotificationPanel({ isOpen, onClose }) {
  const { notifications, unreadCount, markAllRead, markOneRead } = useNotifications()

  if (!isOpen) return null

  function timeAgo(ts) {
    const diff = (Date.now() - new Date(ts).getTime()) / 1000
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Panel */}
      <div className="absolute right-0 top-full mt-2 w-96 max-h-[500px] overflow-hidden glass-card !rounded-xl shadow-2xl z-50 animate-slide-up border border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-neon-green" />
            <span className="text-sm font-semibold text-white">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-neon-green/10 text-neon-green rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1 text-xs text-white/40 hover:text-neon-green transition-colors"
            >
              <CheckCheck className="w-3 h-3" />
              Mark all read
            </button>
          )}
        </div>

        {/* Notification list */}
        <div className="overflow-y-auto max-h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="w-8 h-8 text-white/10 mx-auto mb-2" />
              <p className="text-sm text-white/30">No notifications yet</p>
              <p className="text-xs text-white/15 mt-1">Dispatch a delivery to see notifications</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.read && markOneRead(n.id)}
                className={`flex items-start gap-3 p-4 border-b border-white/3 hover:bg-white/[0.02] transition-colors cursor-pointer ${
                  !n.read ? 'bg-neon-green/[0.02]' : ''
                }`}
              >
                <div
                  className="p-2 rounded-lg flex-shrink-0 mt-0.5"
                  style={{
                    background: n.type === 'customer'
                      ? 'rgba(0,217,245,0.1)'
                      : 'rgba(0,245,160,0.1)',
                  }}
                >
                  {n.type === 'customer' ? (
                    <Package className="w-4 h-4 text-neon-blue" />
                  ) : (
                    <Truck className="w-4 h-4 text-neon-green" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {n.title}
                    </span>
                    {!n.read && (
                      <div className="w-1.5 h-1.5 bg-neon-green rounded-full flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-white/40 mt-0.5 leading-relaxed line-clamp-2">
                    {n.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                      n.type === 'customer'
                        ? 'bg-neon-blue/10 text-neon-blue'
                        : 'bg-neon-green/10 text-neon-green'
                    }`}>
                      {n.type === 'customer' ? 'Customer' : 'Admin'}
                    </span>
                    <span className="text-[10px] text-white/20">{timeAgo(n.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  )
}

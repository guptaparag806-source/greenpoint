import React from 'react';
import { Link } from 'react-router-dom';
import { X, CheckCircle2, AlertTriangle, Heart, Gift, Info, CheckCheck } from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useEcoStore();

  if (!isOpen) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'charity':
        return <Heart className="w-5 h-5 text-rose-500" />;
      case 'reward':
        return <Gift className="w-5 h-5 text-amber-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm transition-opacity"
      ></div>

      {/* Drawer Content */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-sage">
          {/* Header */}
          <div className="p-5 border-b border-sage flex items-center justify-between bg-cream/70">
            <div>
              <h2 className="text-lg font-black text-charcoal">Notification Center</h2>
              <p className="text-xs text-muted">Real-time alerts, points & IoT status</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={markAllNotificationsRead}
                title="Mark all as read"
                className="p-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg flex items-center gap-1"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Clear</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 text-muted hover:text-charcoal hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List of Notifications */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  🌱
                </div>
                <h3 className="text-sm font-bold text-charcoal">You're all caught up!</h3>
                <p className="text-xs text-muted mt-1">No new alerts or pending tasks.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    n.read
                      ? 'bg-slate-50/70 border-slate-100 opacity-75'
                      : 'bg-white border-emerald-200/70 shadow-sm hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{getIcon(n.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-charcoal truncate">{n.title}</h4>
                        <span className="text-[10px] text-muted whitespace-nowrap ml-2">{n.timestamp}</span>
                      </div>
                      <p className="text-xs text-muted mt-1 leading-relaxed">{n.message}</p>
                      {n.link && (
                        <Link
                          to={n.link}
                          onClick={onClose}
                          className="inline-block mt-2 text-[11px] font-bold text-emerald-600 hover:underline"
                        >
                          View Details →
                        </Link>
                      )}
                    </div>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1"></span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer note */}
          <div className="p-4 bg-slate-50 border-t border-sage text-center text-[11px] text-muted">
            Notifications are synchronized with live IoT smart bin telemetry.
          </div>
        </div>
      </div>
    </div>
  );
};

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as notificationsService from '../services/notifications';

const NotificationContext = createContext({ unread: 0, refreshUnread: () => {}, setUnread: () => {} });

export function NotificationProvider({ children }) {
  const [unread, setUnread] = useState(0);
  const refreshUnread = useCallback(async () => {
    try { setUnread((await notificationsService.unreadCount()).count || 0); } catch { /* badge is best effort */ }
  }, []);

  useEffect(() => {
    refreshUnread();
    const t = setInterval(refreshUnread, 60000);
    return () => clearInterval(t);
  }, [refreshUnread]);

  const value = useMemo(() => ({ unread, setUnread, refreshUnread }), [unread, refreshUnread]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotificationCount = () => useContext(NotificationContext);

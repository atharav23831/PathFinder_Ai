import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export type NotificationType = 'roadmap' | 'skill' | 'resume' | 'career' | 'system';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: NotificationType;
  link?: string;
}

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  addNotification: (notification: {
    title: string;
    message: string;
    type?: NotificationType;
    link?: string;
  }) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const getDefaultNotifications = (): NotificationItem[] => [
  {
    id: 'notif-1',
    title: 'Resume Processed',
    message: 'Extracted 17 technical skills from Alex_Chen_Resume.pdf with verified NLP extraction.',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    read: false,
    type: 'resume',
    link: '/resume-analyzer',
  },
  {
    id: 'notif-2',
    title: 'Curriculum Roadmap Active',
    message: 'Milestones and schedule updated to align with your target career goals.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: false,
    type: 'roadmap',
    link: '/roadmap',
  },
  {
    id: 'notif-3',
    title: 'Curated Recommendations',
    message: 'New high-yield courses and interactive tutorials match your critical missing skills.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    read: true,
    type: 'system',
    link: '/recommendations',
  },
];

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const storageKey = user ? `pathfinder_notifications_${user.id}` : 'pathfinder_notifications_guest';

  // Load from localStorage or initialize defaults
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setNotifications(JSON.parse(stored));
      } else {
        const defaults = getDefaultNotifications();
        setNotifications(defaults);
        localStorage.setItem(storageKey, JSON.stringify(defaults));
      }
    } catch {
      setNotifications(getDefaultNotifications());
    }
  }, [storageKey]);

  // Persist whenever notifications change
  const saveNotifications = (items: NotificationItem[]) => {
    setNotifications(items);
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (err) {
      console.error('Failed to save notifications', err);
    }
  };

  const markAsRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveNotifications(updated);
  };

  const markAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    saveNotifications(updated);
  };

  const clearAll = () => {
    saveNotifications([]);
  };

  const addNotification = (item: {
    title: string;
    message: string;
    type?: NotificationType;
    link?: string;
  }) => {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      title: item.title,
      message: item.message,
      timestamp: new Date().toISOString(),
      read: false,
      type: item.type || 'system',
      link: item.link,
    };
    saveNotifications([newNotif, ...notifications]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        clearAll,
        addNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

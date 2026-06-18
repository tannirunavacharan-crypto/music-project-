import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, LogOut, User, Disc, Menu } from 'lucide-react';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Generate role-specific notifications
  useEffect(() => {
    if (!user) return;
    
    let list = [
      { id: 1, title: 'Upcoming Deadline', desc: 'Nike Air Max campaign track is due in 15 days.', time: '1h ago', read: false, type: 'warning' },
    ];

    if (user.role === 'Admin' || user.role === 'Project Manager') {
      list.push(
        { id: 2, title: 'Revision Requested', desc: 'Marvel Studios requested a new solo cello hook.', time: '4h ago', read: false, type: 'info' },
        { id: 3, title: 'New Project Brief', desc: 'Client John Marvel submitted a end credits cue.', time: '1d ago', read: true, type: 'success' }
      );
    } else if (user.role === 'Music Composer/Producer') {
      list.push(
        { id: 2, title: 'Task Assigned', desc: 'Sarah assigned "Live cello recording session" to you.', time: '2h ago', read: false, type: 'info' }
      );
    } else if (user.role === 'Client') {
      list.push(
        { id: 2, title: 'Track Uploaded', desc: 'Composer uploaded Avengers V1 Mockup. Review now.', time: '30m ago', read: false, type: 'success' }
      );
    }

    setNotifications(list);
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <header className="bg-studio-card border-b border-studio-border h-16 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Toggle Sidebar Button (Mobile) */}
        <button 
          onClick={onToggleSidebar} 
          className="text-studio-textMuted hover:text-studio-accent md:hidden transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-2">
          {/* Neon rotating record icon */}
          <Disc className="w-5 h-5 text-studio-accent animate-spin" style={{ animationDuration: '6s' }} />
          <h2 className="text-lg font-semibold tracking-wider text-studio-text hidden md:block">
            AK BHUKER <span className="text-xs font-light text-studio-accent px-1 border border-studio-accent rounded ml-1 uppercase">Studio Control</span>
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-studio-textMuted hover:text-studio-text rounded-full hover:bg-studio-cardHover transition-all focus:outline-none"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 bg-studio-pink text-white text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-studio-card">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-studio-card border border-studio-border rounded-lg shadow-xl py-2 z-50 text-sm">
              <div className="px-4 py-2 border-b border-studio-border flex justify-between items-center bg-studio-card">
                <span className="font-semibold text-studio-text">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead} 
                    className="text-xs text-studio-accent hover:underline font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-studio-textMuted">
                    No new alerts
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      className={`px-4 py-3 border-b border-studio-border/50 hover:bg-studio-cardHover transition-colors flex flex-col gap-1 ${!n.read ? 'bg-studio-cardHover/30' : ''}`}
                    >
                      <div className="flex justify-between items-start">
                        <span className={`font-semibold text-xs ${
                          n.type === 'warning' ? 'text-studio-gold' : 
                          n.type === 'success' ? 'text-studio-success' : 'text-studio-accent'
                        }`}>
                          {n.title}
                        </span>
                        <span className="text-[10px] text-studio-textMuted">{n.time}</span>
                      </div>
                      <p className="text-xs text-studio-text font-normal">{n.desc}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 border-l border-studio-border pl-6">
          <div className="w-8 h-8 rounded-full bg-studio-purple flex items-center justify-center text-studio-text text-sm font-semibold uppercase">
            {user?.name.charAt(0)}
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-bold text-studio-text leading-tight">{user?.name}</span>
            <span className="text-[10px] font-medium text-studio-accent uppercase tracking-wider leading-none mt-0.5">{user?.role}</span>
          </div>

          <button 
            onClick={logout} 
            title="Log Out"
            className="p-2 text-studio-textMuted hover:text-studio-danger rounded-full hover:bg-studio-cardHover transition-all focus:outline-none ml-2"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

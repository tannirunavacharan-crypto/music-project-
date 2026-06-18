import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Music, 
  PlusSquare, 
  Users, 
  BarChart2, 
  X,
  Disc
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const menuItems = [
    { 
      path: '/', 
      name: 'Dashboard', 
      icon: LayoutDashboard,
      roles: ['Admin', 'Project Manager', 'Music Composer/Producer', 'Client']
    },
    { 
      path: '/projects', 
      name: 'Projects', 
      icon: Music,
      roles: ['Admin', 'Project Manager', 'Music Composer/Producer', 'Client']
    },
    { 
      path: '/projects/new', 
      name: 'Add Brief', 
      icon: PlusSquare,
      roles: ['Admin', 'Project Manager', 'Client']
    },
    { 
      path: '/clients', 
      name: 'Clients', 
      icon: Users,
      roles: ['Admin', 'Project Manager', 'Music Composer/Producer']
    },
    { 
      path: '/reports', 
      name: 'Reports & Analytics', 
      icon: BarChart2,
      roles: ['Admin', 'Project Manager', 'Music Composer/Producer']
    }
  ];

  // Filter menu items by user role
  const filteredItems = menuItems.filter(item => item.roles.includes(user?.role));

  const linkClasses = ({ isActive }) => 
    `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
      isActive 
        ? 'bg-gradient-to-r from-studio-purple to-studio-pink/80 text-white shadow-glow-pink' 
        : 'text-studio-textMuted hover:text-studio-text hover:bg-studio-cardHover'
    }`;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 bg-studio-card border-r border-studio-border w-64 z-50 transform transition-transform duration-300 ease-in-out flex flex-col justify-between
        md:translate-x-0 md:static md:h-screen
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          {/* Top Logo Panel */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-studio-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-gradient-to-tr from-studio-accent to-studio-pink flex items-center justify-center shadow-glow">
                <Disc className="w-5 h-5 text-studio-bg animate-spin" style={{ animationDuration: '10s' }} />
              </div>
              <span className="font-extrabold text-studio-text tracking-widest text-base">
                AK BHUKER
              </span>
            </div>
            
            {/* Close button (Mobile only) */}
            <button 
              onClick={onClose}
              className="text-studio-textMuted hover:text-studio-text md:hidden transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 flex flex-col gap-1.5 mt-2">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink 
                  key={item.path} 
                  to={item.path} 
                  end={item.path === '/'}
                  onClick={onClose}
                  className={linkClasses}
                >
                  <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Lower Studio Status Card */}
        <div className="p-4 border-t border-studio-border/50 bg-studio-bg/40 m-4 rounded-xl">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-studio-success animate-ping"></span>
            <span className="text-xs font-semibold text-studio-text">Console Online</span>
          </div>
          <p className="text-[10px] text-studio-textMuted mt-1">
            Secure SSH Studio Interface. Role session token active.
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

import React from 'react';
import { CalendarCheck, Users, Settings, LogOut } from 'lucide-react';

export const MobileNav = ({ activeSection, setActiveSection, onLogout }) => {
  return (
    <nav className="mobile-nav">
      <a 
        className={`mobile-nav-link ${activeSection === 'dashboard' ? 'active' : ''}`}
        onClick={() => setActiveSection('dashboard')}
      >
        <CalendarCheck size={20} />
        <span>Asistencia</span>
      </a>
      <a 
        className={`mobile-nav-link ${activeSection === 'personal' ? 'active' : ''}`}
        onClick={() => setActiveSection('personal')}
      >
        <Users size={20} />
        <span>Personal</span>
      </a>
      <a 
        className={`mobile-nav-link ${activeSection === 'settings' ? 'active' : ''}`}
        onClick={() => setActiveSection('settings')}
      >
        <Settings size={20} />
        <span>Ajustes</span>
      </a>
      <a 
        className="mobile-nav-link"
        onClick={onLogout}
      >
        <LogOut size={20} />
        <span>Salir</span>
      </a>
    </nav>
  );
};

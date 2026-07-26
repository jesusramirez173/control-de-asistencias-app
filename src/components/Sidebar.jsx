import React from 'react';
import { CalendarCheck, Users, Settings, LogOut, Moon, Sun } from 'lucide-react';

export const Sidebar = ({ activeSection, setActiveSection, directivoNombre, customLogo, isDarkTheme, toggleTheme, onLogout }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="institution-logo">
          <img src={customLogo || "/logo.png"} alt="Logo Institución" />
        </div>
        <div className="institution-info">
          <h2 className="institution-name">José Rafael Viso</h2>
          <span className="institution-subtitle">Control Asistencias</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        <li className={`menu-item ${activeSection === 'dashboard' ? 'active' : ''}`}>
          <a className="menu-link" onClick={() => setActiveSection('dashboard')}>
            <CalendarCheck size={20} />
            <span>Hojas de Asistencia</span>
          </a>
        </li>
        <li className={`menu-item ${activeSection === 'personal' ? 'active' : ''}`}>
          <a className="menu-link" onClick={() => setActiveSection('personal')}>
            <Users size={20} />
            <span>Gestión de Personal</span>
          </a>
        </li>
        <li className={`menu-item ${activeSection === 'settings' ? 'active' : ''}`}>
          <a className="menu-link" onClick={() => setActiveSection('settings')}>
            <Settings size={20} />
            <span>Configuración</span>
          </a>
        </li>
      </nav>

      <div style={{ padding: '10px 0' }}>
        <button 
          onClick={toggleTheme}
          style={{
            width: '100%',
            padding: '8px 12px',
            background: 'var(--bg-app)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}
        >
          {isDarkTheme ? <Sun size={16} color="var(--ven-yellow)" /> : <Moon size={16} />}
          <span>{isDarkTheme ? 'Modo Claro' : 'Modo Oscuro'}</span>
        </button>
      </div>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">
            {directivoNombre ? directivoNombre.charAt(0).toUpperCase() : 'D'}
          </div>
          <div className="user-info">
            <span className="user-name">{directivoNombre || 'Directivo'}</span>
            <span className="user-role">Administrador</span>
          </div>
        </div>
        <button className="btn-logout" title="Cerrar Sesión" onClick={onLogout}>
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

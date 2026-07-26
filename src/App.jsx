import React, { useState, useEffect } from 'react';
import { dbService } from './services/db';
import { LandingView } from './components/LandingView';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { Dashboard } from './components/Dashboard';
import { PersonalManagement } from './components/PersonalManagement';
import { SettingsView } from './components/SettingsView';
import { AttendanceModal } from './components/AttendanceModal';
import { PersonalModal } from './components/PersonalModal';

export const App = () => {
  // Estado de Sesión y Navegación
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard'); // 'dashboard', 'personal', 'settings'
  
  // Tema Claro / Oscuro
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    return localStorage.getItem('ue_viso_theme') === 'dark';
  });

  // Datos
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [personalList, setPersonalList] = useState([]);
  const [asistencias, setAsistencias] = useState([]);
  const [config, setConfig] = useState(dbService.getConfig());

  // Modales
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedAttendanceRecord, setSelectedAttendanceRecord] = useState(null);

  const [isPersonalModalOpen, setIsPersonalModalOpen] = useState(false);
  const [selectedPersonalToEdit, setSelectedPersonalToEdit] = useState(null);

  // Cargar datos iniciales
  useEffect(() => {
    const session = localStorage.getItem('ue_viso_rodriguez_session');
    if (session) {
      setIsAuthenticated(true);
    }
    setPersonalList(dbService.getPersonal(true));
  }, []);

  // Efecto de actualización de asistencias según la fecha seleccionada
  useEffect(() => {
    if (isAuthenticated) {
      setAsistencias(dbService.getAsistenciasPorFecha(selectedDate));
    }
  }, [selectedDate, isAuthenticated, personalList]);

  // Aplicar tema en body
  useEffect(() => {
    if (isDarkTheme) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('ue_viso_theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('ue_viso_theme', 'light');
    }
  }, [isDarkTheme]);

  // Handlers de Login / Logout
  const handleLogin = () => {
    localStorage.setItem('ue_viso_rodriguez_session', JSON.stringify({ user: 'Directivo' }));
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('ue_viso_rodriguez_session');
    setIsAuthenticated(false);
  };

  const toggleTheme = () => {
    setIsDarkTheme(prev => !prev);
  };

  // Handlers de Asistencias
  const handleStatusChange = (fecha, personalId, nuevoEstado) => {
    dbService.setEstadoAsistencia(fecha, personalId, nuevoEstado);
    setAsistencias(dbService.getAsistenciasPorFecha(selectedDate));
  };

  const handleSaveAttendanceDetail = (personalId, datos) => {
    dbService.updateAsistenciaDetalle(selectedDate, personalId, datos);
    setAsistencias(dbService.getAsistenciasPorFecha(selectedDate));
  };

  const handleOpenAttendanceDetailModal = (record) => {
    setSelectedAttendanceRecord(record);
    setIsAttendanceModalOpen(true);
  };

  // Handlers de Personal
  const handleSavePersonal = (datosPersona) => {
    if (datosPersona.id) {
      dbService.updatePersonal(datosPersona.id, datosPersona);
    } else {
      dbService.addPersonal(datosPersona);
    }
    setPersonalList(dbService.getPersonal(true));
  };

  const handleToggleEstadoPersonal = (id) => {
    dbService.toggleEstadoPersonal(id);
    setPersonalList(dbService.getPersonal(true));
  };

  const handleOpenPersonalModal = (personaToEdit = null) => {
    setSelectedPersonalToEdit(personaToEdit);
    setIsPersonalModalOpen(true);
  };

  // Handlers de Configuración
  const handleSaveConfig = (nuevaConfig) => {
    dbService.saveConfig(nuevaConfig);
    setConfig(dbService.getConfig());
  };

  if (!isAuthenticated) {
    return <LandingView onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      {/* Navegación Lateral en Escritorio */}
      <Sidebar 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        directivoNombre={config.directivoNombre}
        customLogo={config.logo}
        isDarkTheme={isDarkTheme}
        toggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      {/* Navegación Inferior en Móviles Android */}
      <MobileNav 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        onLogout={handleLogout}
      />

      {/* Contenido Principal */}
      <main className="main-content">
        {activeSection === 'dashboard' && (
          <Dashboard 
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            asistencias={asistencias}
            onStatusChange={handleStatusChange}
            onOpenDetailModal={handleOpenAttendanceDetailModal}
            directivoNombre={config.directivoNombre}
          />
        )}

        {activeSection === 'personal' && (
          <PersonalManagement 
            personalList={personalList}
            onOpenModal={handleOpenPersonalModal}
            onToggleEstado={handleToggleEstadoPersonal}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView 
            config={config}
            onSaveConfig={handleSaveConfig}
            isDarkTheme={isDarkTheme}
            toggleTheme={toggleTheme}
          />
        )}
      </main>

      {/* Modales */}
      <AttendanceModal 
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
        record={selectedAttendanceRecord}
        onSave={handleSaveAttendanceDetail}
      />

      <PersonalModal 
        isOpen={isPersonalModalOpen}
        onClose={() => setIsPersonalModalOpen(false)}
        personalToEdit={selectedPersonalToEdit}
        onSave={handleSavePersonal}
      />
    </div>
  );
};
export default App;

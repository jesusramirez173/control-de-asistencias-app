import React, { useState } from 'react';
import { Users, CheckCircle, XCircle, Clock, ShieldAlert, ChevronLeft, ChevronRight, Download, Edit3, MapPin } from 'lucide-react';
import { exportarAsistenciaExcel } from '../services/excel';

export const Dashboard = ({ 
  selectedDate, 
  setSelectedDate, 
  asistencias, 
  onStatusChange, 
  onOpenDetailModal, 
  directivoNombre 
}) => {
  const [roleFilter, setRoleFilter] = useState('Todos');

  // Filtrar por rol
  const asistenciasFiltradas = asistencias.filter(item => {
    if (roleFilter === 'Todos') return true;
    return item.cargo === roleFilter;
  });

  // Cálculo de estadísticas
  const total = asistencias.length;
  const presentes = asistencias.filter(a => a.estado === 'presente').length;
  const ausentes = asistencias.filter(a => a.estado === 'ausente').length;
  const retardos = asistencias.filter(a => a.estado === 'retardado').length;
  const especiales = asistencias.filter(a => a.estado === 'reposo' || a.estado === 'vacaciones').length;

  const handlePrevDate = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDate = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleExport = () => {
    exportarAsistenciaExcel(selectedDate, asistenciasFiltradas, directivoNombre);
  };

  return (
    <section className="view-section active">
      {/* Banner de Bienvenida Humano */}
      <div className="welcome-banner">
        <div className="welcome-banner-grid">
          <div className="welcome-banner-content">
            <h2>¡Hola, {directivoNombre || 'Directivo'}!</h2>
            <p>Bienvenido al Control de Asistencias de la <strong>U.E. José Rafael Viso Rodríguez</strong>. Registra la jornada diaria del personal.</p>
            <div className="welcome-banner-badge">
              <MapPin size={14} />
              <span>Calabozo, Estado Guárico</span>
            </div>
          </div>
          <div className="welcome-banner-image">
            <img src="/school_photo.png" alt="Escuela U.E. Viso Rodríguez" />
          </div>
        </div>
      </div>

      {/* Encabezado */}
      <div className="view-header">
        <div className="view-title-container">
          <h1>Hojas de Asistencia</h1>
          <p>Monitoreo y registro diario del personal escolar</p>
        </div>
        <div className="view-actions">
          <button className="btn-success" onClick={handleExport}>
            <Download size={18} /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Tarjetas de Estadísticas */}
      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon"><Users size={24} /></div>
          <div className="stat-info">
            <span className="stat-value">{total}</span>
            <span className="stat-label">Personal Activo</span>
          </div>
        </div>
        <div className="stat-card stat-presentes">
          <div className="stat-icon"><CheckCircle size={24} /></div>
          <div className="stat-info">
            <span className="stat-value">{presentes}</span>
            <span className="stat-label">Presentes</span>
          </div>
        </div>
        <div className="stat-card stat-ausentes">
          <div className="stat-icon"><XCircle size={24} /></div>
          <div className="stat-info">
            <span className="stat-value">{ausentes}</span>
            <span className="stat-label">Ausentes</span>
          </div>
        </div>
        <div className="stat-card stat-retardos">
          <div className="stat-icon"><Clock size={24} /></div>
          <div className="stat-info">
            <span className="stat-value">{retardos}</span>
            <span className="stat-label">Retardados</span>
          </div>
        </div>
        <div className="stat-card stat-especial">
          <div className="stat-icon"><ShieldAlert size={24} /></div>
          <div className="stat-info">
            <span className="stat-value">{especiales}</span>
            <span className="stat-label">Reposo / Permisos</span>
          </div>
        </div>
      </div>

      {/* Selector de fecha y Filtros de Rol */}
      <div className="toolbar-section">
        <div className="date-selector">
          <button className="btn-icon" onClick={handlePrevDate} title="Día Anterior">
            <ChevronLeft size={20} />
          </button>
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button className="btn-icon" onClick={handleNextDate} title="Día Siguiente">
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="role-filters">
          {['Todos', 'Docente', 'Obrero', 'Administrativo'].map(role => (
            <button 
              key={role}
              className={`filter-btn ${roleFilter === role ? 'active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla Principal (Escritorio) */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Cédula</th>
              <th>Nombre y Apellido</th>
              <th>Cargo</th>
              <th>Departamento / Grado</th>
              <th>Estado</th>
              <th>Llegada</th>
              <th>Salida</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {asistenciasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  No hay personal registrado en esta categoría.
                </td>
              </tr>
            ) : (
              asistenciasFiltradas.map(item => (
                <tr key={item.personalId}>
                  <td><strong>{item.cedula}</strong></td>
                  <td>{item.nombre}</td>
                  <td>
                    <span className={`badge-role badge-${item.cargo.toLowerCase()}`}>
                      {item.cargo}
                    </span>
                  </td>
                  <td>{item.departamento}</td>
                  <td>
                    <select 
                      className={`status-select ${item.estado}`}
                      value={item.estado}
                      onChange={(e) => onStatusChange(selectedDate, item.personalId, e.target.value)}
                    >
                      <option value="presente">Presente</option>
                      <option value="retardado">Retardado</option>
                      <option value="ausente">Ausente</option>
                      <option value="reposo">Reposo</option>
                      <option value="vacaciones">Vacaciones</option>
                    </select>
                  </td>
                  <td>{item.horaLlegada || '-'}</td>
                  <td>{item.horaSalida || '-'}</td>
                  <td>
                    <button className="btn-icon" onClick={() => onOpenDetailModal(item)} title="Editar Detalles">
                      <Edit3 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Tarjetas Móviles (Android) */}
      <div className="mobile-cards-container">
        {asistenciasFiltradas.map(item => (
          <div className="mobile-card" key={item.personalId}>
            <div className="mobile-card-header">
              <div>
                <div className="mobile-card-name">{item.nombre}</div>
                <div className="mobile-card-cedula">{item.cedula} — {item.departamento}</div>
              </div>
              <span className={`badge-role badge-${item.cargo.toLowerCase()}`}>
                {item.cargo}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
              <select 
                className={`status-select ${item.estado}`}
                value={item.estado}
                onChange={(e) => onStatusChange(selectedDate, item.personalId, e.target.value)}
              >
                <option value="presente">Presente</option>
                <option value="retardado">Retardado</option>
                <option value="ausente">Ausente</option>
                <option value="reposo">Reposo</option>
                <option value="vacaciones">Vacaciones</option>
              </select>

              <button className="btn-icon" onClick={() => onOpenDetailModal(item)}>
                <Edit3 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

    </section>
  );
};

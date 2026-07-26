import React, { useState } from 'react';
import { UserPlus, Edit, UserX, UserCheck } from 'lucide-react';

export const PersonalManagement = ({ personalList, onOpenModal, onToggleEstado }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('Todos');

  const listFiltrada = personalList.filter(item => {
    const matchSearch = item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        item.cedula.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        item.departamento.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = filterRole === 'Todos' || item.cargo === filterRole;
    return matchSearch && matchRole;
  });

  return (
    <section className="view-section active">
      <div className="view-header">
        <div className="view-title-container">
          <h1>Gestión de Personal</h1>
          <p>Administración del cuerpo docente, obrero y administrativo</p>
        </div>
        <div className="view-actions">
          <button className="btn-primary" onClick={() => onOpenModal(null)}>
            <UserPlus size={18} /> Agregar Personal
          </button>
        </div>
      </div>

      {/* Barra de búsqueda y Filtros */}
      <div className="toolbar-section">
        <div style={{ flex: 1, minWidth: '220px' }}>
          <input 
            type="text"
            placeholder="Buscar por cédula, nombre o departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-app)',
              color: 'var(--text-main)',
              outline: 'none'
            }}
          />
        </div>

        <div className="role-filters">
          {['Todos', 'Docente', 'Obrero', 'Administrativo'].map(role => (
            <button 
              key={role}
              className={`filter-btn ${filterRole === role ? 'active' : ''}`}
              onClick={() => setFilterRole(role)}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de Personal */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Cédula</th>
              <th>Nombre y Apellido</th>
              <th>Cargo</th>
              <th>Departamento / Grado</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {listFiltrada.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                  No se encontraron resultados.
                </td>
              </tr>
            ) : (
              listFiltrada.map(persona => (
                <tr key={persona.id} style={{ opacity: persona.activo ? 1 : 0.6 }}>
                  <td><strong>{persona.cedula}</strong></td>
                  <td>{persona.nombre}</td>
                  <td>
                    <span className={`badge-role badge-${persona.cargo.toLowerCase()}`}>
                      {persona.cargo}
                    </span>
                  </td>
                  <td>{persona.departamento}</td>
                  <td>
                    <span style={{ 
                      color: persona.activo ? 'var(--color-presente)' : 'var(--color-ausente)',
                      fontWeight: 700,
                      fontSize: '0.85rem'
                    }}>
                      {persona.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn-icon" onClick={() => onOpenModal(persona)} title="Editar">
                        <Edit size={16} />
                      </button>
                      <button 
                        className="btn-icon" 
                        onClick={() => onToggleEstado(persona.id)} 
                        title={persona.activo ? 'Desactivar' : 'Activar'}
                      >
                        {persona.activo ? <UserX size={16} color="var(--color-ausente)" /> : <UserCheck size={16} color="var(--color-presente)" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Vista Móvil (Android) */}
      <div className="mobile-cards-container">
        {listFiltrada.map(persona => (
          <div className="mobile-card" key={persona.id} style={{ opacity: persona.activo ? 1 : 0.6 }}>
            <div className="mobile-card-header">
              <div>
                <div className="mobile-card-name">{persona.nombre}</div>
                <div className="mobile-card-cedula">{persona.cedula} — {persona.departamento}</div>
              </div>
              <span className={`badge-role badge-${persona.cargo.toLowerCase()}`}>
                {persona.cargo}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <button className="btn-icon" onClick={() => onOpenModal(persona)}>
                <Edit size={16} />
              </button>
              <button className="btn-icon" onClick={() => onToggleEstado(persona.id)}>
                {persona.activo ? <UserX size={16} color="var(--color-ausente)" /> : <UserCheck size={16} color="var(--color-presente)" />}
              </button>
            </div>
          </div>
        ))}
      </div>

    </section>
  );
};

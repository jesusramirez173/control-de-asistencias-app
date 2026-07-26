import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

export const AttendanceModal = ({ isOpen, onClose, record, onSave }) => {
  const [estado, setEstado] = useState('presente');
  const [horaLlegada, setHoraLlegada] = useState('');
  const [horaSalida, setHoraSalida] = useState('');
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    if (record) {
      setEstado(record.estado || 'presente');
      setHoraLlegada(record.horaLlegada || '');
      setHoraSalida(record.horaSalida || '');
      setComentario(record.comentario || '');
    }
  }, [record]);

  if (!isOpen || !record) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(record.personalId, {
      estado,
      horaLlegada,
      horaSalida,
      comentario
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{record.nombre}</h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{record.cargo} — {record.cedula}</span>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Estado de Asistencia</label>
            <select value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="presente">Presente</option>
              <option value="retardado">Retardado / Llegada Tardía</option>
              <option value="ausente">Ausente / Inasistencia</option>
              <option value="reposo">Reposo Médico</option>
              <option value="vacaciones">Vacaciones / Permiso</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Hora de Llegada</label>
              <input 
                type="time" 
                value={horaLlegada} 
                onChange={(e) => setHoraLlegada(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Hora de Salida</label>
              <input 
                type="time" 
                value={horaSalida} 
                onChange={(e) => setHoraSalida(e.target.value)} 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Observaciones / Justificación</label>
            <textarea 
              rows="3"
              placeholder="Escriba comentarios u observaciones..." 
              value={comentario} 
              onChange={(e) => setComentario(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              <Check size={18} /> Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

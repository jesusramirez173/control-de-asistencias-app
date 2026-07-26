import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save } from 'lucide-react';

export const PersonalModal = ({ isOpen, onClose, personalToEdit, onSave }) => {
  const [cedula, setCedula] = useState('');
  const [nombre, setNombre] = useState('');
  const [cargo, setCargo] = useState('Docente');
  const [departamento, setDepartamento] = useState('');

  useEffect(() => {
    if (personalToEdit) {
      setCedula(personalToEdit.cedula || '');
      setNombre(personalToEdit.nombre || '');
      setCargo(personalToEdit.cargo || 'Docente');
      setDepartamento(personalToEdit.departamento || '');
    } else {
      setCedula('');
      setNombre('');
      setCargo('Docente');
      setDepartamento('');
    }
  }, [personalToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cedula.trim() || !nombre.trim() || !departamento.trim()) {
      alert('Por favor complete todos los campos obligatorios.');
      return;
    }
    onSave({
      id: personalToEdit ? personalToEdit.id : null,
      cedula,
      nombre,
      cargo,
      departamento
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontSize: '1.2rem', margin: 0 }}>
            {personalToEdit ? 'Editar Personal' : 'Registrar Nuevo Personal'}
          </h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Cédula de Identidad *</label>
            <input 
              type="text"
              placeholder="Ej. V-15.420.930"
              value={cedula} 
              onChange={(e) => setCedula(e.target.value)} 
              required
            />
          </div>

          <div className="form-group">
            <label>Nombre y Apellido *</label>
            <input 
              type="text"
              placeholder="Ej. Lcda. María Josefina Pérez"
              value={nombre} 
              onChange={(e) => setNombre(e.target.value)} 
              required
            />
          </div>

          <div className="form-group">
            <label>Cargo / Función *</label>
            <select value={cargo} onChange={(e) => setCargo(e.target.value)}>
              <option value="Docente">Docente</option>
              <option value="Obrero">Obrero</option>
              <option value="Administrativo">Administrativo</option>
            </select>
          </div>

          <div className="form-group">
            <label>Departamento / Grado Asignado *</label>
            <input 
              type="text"
              placeholder="Ej. Primaria - 4to Grado B"
              value={departamento} 
              onChange={(e) => setDepartamento(e.target.value)} 
              required
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {personalToEdit ? <Save size={18} /> : <UserPlus size={18} />}
              {personalToEdit ? ' Guardar Cambios' : ' Agregar Personal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

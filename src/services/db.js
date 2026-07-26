/**
 * src/services/db.js - Capa de Datos Local y Firebase para Control de Asistencias
 * U.E. José Rafael Viso Rodríguez
 */

const STORAGE_KEY = 'ue_viso_rodriguez_asistencias_db';

const defaultState = {
  personal: [
    { id: '1', cedula: 'V-14.829.401', nombre: 'Prof. Carmen Elena Silva', cargo: 'Docente', departamento: 'Primaria - 5to Grado A', activo: true, fechaRegistro: new Date().toISOString() },
    { id: '2', cedula: 'V-16.294.018', nombre: 'Prof. Carlos Luis Mendoza', cargo: 'Docente', departamento: 'Bachillerato - Matemática', activo: true, fechaRegistro: new Date().toISOString() },
    { id: '3', cedula: 'V-11.401.928', nombre: 'Yolanda Mercedes Flores', cargo: 'Administrativo', departamento: 'Secretaría de Control de Estudios', activo: true, fechaRegistro: new Date().toISOString() },
    { id: '4', cedula: 'V-18.102.394', nombre: 'José Gregorio Castillo', cargo: 'Obrero', departamento: 'Mantenimiento General', activo: true, fechaRegistro: new Date().toISOString() },
    { id: '5', cedula: 'V-20.938.482', nombre: 'Luis Alberto Rondón', cargo: 'Obrero', departamento: 'Vigilancia y Seguridad', activo: true, fechaRegistro: new Date().toISOString() },
    { id: '6', cedula: 'V-15.302.948', nombre: 'Lcda. Yelitza María Colmenares', cargo: 'Administrativo', departamento: 'Subdirección Administrativa', activo: true, fechaRegistro: new Date().toISOString() }
  ],
  asistencias: {},
  config: {
    logo: null,
    directivoNombre: 'Directivo',
    firebase: {
      enabled: false,
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: ''
    }
  }
};

class DBService {
  constructor() {
    this.data = this.loadData();
  }

  loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...defaultState, ...parsed };
      }
    } catch (e) {
      console.error('Error cargando datos locales:', e);
    }
    
    // Asistencias iniciales de demostración para la fecha de hoy
    const hoy = new Date().toISOString().split('T')[0];
    const initialAsistencias = {
      [hoy]: [
        { personalId: '1', estado: 'presente', horaLlegada: '07:05', horaSalida: '12:45', comentario: 'Llegó puntual.' },
        { personalId: '2', estado: 'retardado', horaLlegada: '07:45', horaSalida: '12:40', comentario: 'Retraso por transporte público.' },
        { personalId: '3', estado: 'presente', horaLlegada: '07:15', horaSalida: '14:00', comentario: '' },
        { personalId: '4', estado: 'reposo', horaLlegada: '', horaSalida: '', comentario: 'Certificado médico.' },
        { personalId: '5', estado: 'ausente', horaLlegada: '', horaSalida: '', comentario: 'Sin justificación.' },
        { personalId: '6', estado: 'vacaciones', horaLlegada: '', horaSalida: '', comentario: 'Período reglamentario.' }
      ]
    };

    const state = { ...defaultState, asistencias: initialAsistencias };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  }

  saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  // --- Personal CRUD ---
  getPersonal(incluirInactivos = false) {
    return incluirInactivos 
      ? this.data.personal 
      : this.data.personal.filter(p => p.activo);
  }

  addPersonal(persona) {
    const nuevaPersona = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      cedula: persona.cedula.trim(),
      nombre: persona.nombre.trim(),
      cargo: persona.cargo,
      departamento: persona.departamento.trim(),
      activo: true,
      fechaRegistro: new Date().toISOString()
    };
    this.data.personal.push(nuevaPersona);
    this.saveData();
    return nuevaPersona;
  }

  updatePersonal(id, datos) {
    const idx = this.data.personal.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.data.personal[idx] = { ...this.data.personal[idx], ...datos };
      this.saveData();
      return this.data.personal[idx];
    }
    return null;
  }

  toggleEstadoPersonal(id) {
    const persona = this.data.personal.find(p => p.id === id);
    if (persona) {
      persona.activo = !persona.activo;
      this.saveData();
    }
  }

  // --- Asistencias CRUD ---
  getAsistenciasPorFecha(fecha) {
    const personalActivo = this.getPersonal(false);
    const asistenciasFecha = this.data.asistencias[fecha] || [];

    return personalActivo.map(persona => {
      const registro = asistenciasFecha.find(a => a.personalId === persona.id);
      return {
        personalId: persona.id,
        nombre: persona.nombre,
        cedula: persona.cedula,
        cargo: persona.cargo,
        departamento: persona.departamento,
        estado: registro ? registro.estado : 'presente',
        horaLlegada: registro ? registro.horaLlegada : '07:00',
        horaSalida: registro ? registro.horaSalida : '12:30',
        comentario: registro ? registro.comentario : ''
      };
    });
  }

  setEstadoAsistencia(fecha, personalId, nuevoEstado) {
    if (!this.data.asistencias[fecha]) {
      this.data.asistencias[fecha] = [];
    }

    const reg = this.data.asistencias[fecha].find(a => a.personalId === personalId);
    if (reg) {
      reg.estado = nuevoEstado;
    } else {
      this.data.asistencias[fecha].push({
        personalId,
        estado: nuevoEstado,
        horaLlegada: nuevoEstado === 'presente' || nuevoEstado === 'retardado' ? '07:00' : '',
        horaSalida: nuevoEstado === 'presente' || nuevoEstado === 'retardado' ? '12:30' : '',
        comentario: ''
      });
    }
    this.saveData();
  }

  updateAsistenciaDetalle(fecha, personalId, datos) {
    if (!this.data.asistencias[fecha]) {
      this.data.asistencias[fecha] = [];
    }

    const reg = this.data.asistencias[fecha].find(a => a.personalId === personalId);
    if (reg) {
      Object.assign(reg, datos);
    } else {
      this.data.asistencias[fecha].push({
        personalId,
        ...datos
      });
    }
    this.saveData();
  }

  // --- Configuración ---
  getConfig() {
    return this.data.config;
  }

  saveConfig(nuevaConfig) {
    this.data.config = { ...this.data.config, ...nuevaConfig };
    this.saveData();
  }
}

export const dbService = new DBService();

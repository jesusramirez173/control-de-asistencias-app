/**
 * db.js - Capa de Base de Datos para el Control de Asistencias
 * Gestiona el almacenamiento local (LocalStorage) y la integración con Firebase Firestore.
 */

class DBManager {
  constructor() {
    this.localStorageKey = 'ue_viso_rodriguez_asistencias_db';
    this.data = {
      personal: [],
      asistencias: {}, // Clave: 'YYYY-MM-DD', Valor: [ { personalId, estado, horaLlegada, horaSalida, comentario } ]
      config: {
        logo: null, // Base64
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
    
    this.firebaseApp = null;
    this.firestore = null;
    this.init();
  }

  // Inicializa la base de datos
  init() {
    const localData = localStorage.getItem(this.localStorageKey);
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        this.data = { ...this.data, ...parsed };
      } catch (e) {
        console.error('Error al cargar la base de datos local, restableciendo...', e);
      }
    } else {
      this.loadMockData();
    }
    
    // Si la configuración de Firebase está habilitada, intentar conectarse
    if (this.data.config.firebase.enabled) {
      this.initFirebase();
    }
  }

  // Guarda los datos localmente
  saveLocal() {
    localStorage.setItem(this.localStorageKey, JSON.stringify(this.data));
  }

  // Datos de prueba para comenzar
  loadMockData() {
    this.data.personal = [
      { id: '1', cedula: 'V-14.829.401', nombre: 'Prof. Carmen Elena Silva', cargo: 'Docente', departamento: 'Primaria - 5to Grado A', activo: true, fechaRegistro: new Date().toISOString() },
      { id: '2', cedula: 'V-16.294.018', nombre: 'Prof. Carlos Luis Mendoza', cargo: 'Docente', departamento: 'Bachillerato - Matemática', activo: true, fechaRegistro: new Date().toISOString() },
      { id: '3', cedula: 'V-11.401.928', nombre: 'Yolanda Mercedes Flores', cargo: 'Administrativo', departamento: 'Secretaría de Control de Estudios', activo: true, fechaRegistro: new Date().toISOString() },
      { id: '4', cedula: 'V-18.102.394', nombre: 'José Gregorio Castillo', cargo: 'Obrero', departamento: 'Mantenimiento General', activo: true, fechaRegistro: new Date().toISOString() },
      { id: '5', cedula: 'V-20.938.482', nombre: 'Luis Alberto Rondón', cargo: 'Obrero', departamento: 'Vigilancia y Seguridad', activo: true, fechaRegistro: new Date().toISOString() },
      { id: '6', cedula: 'V-15.302.948', nombre: 'Lcda. Yelitza María Colmenares', cargo: 'Administrativo', departamento: 'Subdirección Administrativa', activo: true, fechaRegistro: new Date().toISOString() }
    ];
    
    // Generar asistencias de prueba para hoy
    const hoy = new Date().toISOString().split('T')[0];
    this.data.asistencias[hoy] = [
      { personalId: '1', estado: 'presente', horaLlegada: '07:05', horaSalida: '12:45', comentario: 'Llegó puntual.' },
      { personalId: '2', estado: 'retardado', horaLlegada: '07:45', horaSalida: '12:40', comentario: 'Retraso por transporte público.' },
      { personalId: '3', estado: 'presente', horaLlegada: '07:15', horaSalida: '14:00', comentario: '' },
      { personalId: '4', estado: 'reposo', horaLlegada: '', horaSalida: '', comentario: 'Presentó certificado médico.' },
      { personalId: '5', estado: 'ausente', horaLlegada: '', horaSalida: '', comentario: 'No reportó inasistencia.' },
      { personalId: '6', estado: 'vacaciones', horaLlegada: '', horaSalida: '', comentario: 'Período reglamentario.' }
    ];
    
    this.saveLocal();
  }

  // --- CRUD PERSONAL ---
  getPersonal(incluirInactivos = false) {
    return incluirInactivos ? this.data.personal : this.data.personal.filter(p => p.activo);
  }

  addPersonal(persona) {
    const nuevaPersona = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      cedula: persona.cedula.trim(),
      nombre: persona.nombre.trim(),
      cargo: persona.cargo, // Docente, Obrero, Administrativo
      departamento: persona.departamento.trim(),
      activo: true,
      fechaRegistro: new Date().toISOString()
    };
    this.data.personal.push(nuevaPersona);
    this.saveLocal();

    if (this.firebaseApp && this.firestore) {
      this.syncPersonaToCloud(nuevaPersona);
    }
    return nuevaPersona;
  }

  updatePersonal(id, datosActualizados) {
    const index = this.data.personal.findIndex(p => p.id === id);
    if (index !== -1) {
      this.data.personal[index] = { ...this.data.personal[index], ...datosActualizados };
      this.saveLocal();
      
      if (this.firebaseApp && this.firestore) {
        this.syncPersonaToCloud(this.data.personal[index]);
      }
      return true;
    }
    return false;
  }

  deletePersonal(id) {
    // Para no romper la integridad referencial de asistencias pasadas, marcamos como inactivo (soft delete)
    return this.updatePersonal(id, { activo: false });
  }

  // --- ASISTENCIAS ---
  getAsistenciasPorFecha(fecha) {
    return this.data.asistencias[fecha] || [];
  }

  guardarAsistenciaDiaria(fecha, listaAsistencias) {
    // listaAsistencias: Array de { personalId, estado, horaLlegada, horaSalida, comentario }
    this.data.asistencias[fecha] = listaAsistencias;
    this.saveLocal();

    if (this.firebaseApp && this.firestore) {
      this.syncAsistenciasToCloud(fecha, listaAsistencias);
    }
  }

  guardarAsistenciaUnitaria(fecha, registroAsistencia) {
    // registroAsistencia: { personalId, estado, horaLlegada, horaSalida, comentario }
    if (!this.data.asistencias[fecha]) {
      this.data.asistencias[fecha] = [];
    }
    
    const index = this.data.asistencias[fecha].findIndex(a => a.personalId === registroAsistencia.personalId);
    if (index !== -1) {
      this.data.asistencias[fecha][index] = registroAsistencia;
    } else {
      this.data.asistencias[fecha].push(registroAsistencia);
    }
    
    this.saveLocal();
    
    if (this.firebaseApp && this.firestore) {
      this.syncAsistenciasToCloud(fecha, this.data.asistencias[fecha]);
    }
  }

  // --- CONFIGURACIÓN Y LOGO ---
  getConfig() {
    return this.data.config;
  }

  saveConfig(nuevaConfig) {
    this.data.config = { ...this.data.config, ...nuevaConfig };
    this.saveLocal();
    
    if (nuevaConfig.firebase) {
      if (nuevaConfig.firebase.enabled) {
        this.initFirebase();
      } else {
        this.disconnectFirebase();
      }
    }
  }

  saveLogo(logoBase64) {
    this.data.config.logo = logoBase64;
    this.saveLocal();
  }

  // --- INTEGRACIÓN CON FIREBASE ---
  initFirebase() {
    const config = this.data.config.firebase;
    if (!config.projectId || !config.apiKey) return;

    try {
      // Firebase se carga mediante CDN en index.html. Verificamos que esté disponible
      if (typeof firebase !== 'undefined') {
        // Evitamos inicializar dos veces
        if (firebase.apps.length === 0) {
          this.firebaseApp = firebase.initializeApp(config);
        } else {
          this.firebaseApp = firebase.app();
        }
        this.firestore = firebase.firestore();
        
        // Habilitar persistencia offline de Firestore
        this.firestore.enablePersistence().catch(err => {
          if (err.code == 'failed-precondition') {
            console.warn('Persistencia de Firestore falló: múltiples pestañas abiertas');
          } else if (err.code == 'unimplemented') {
            console.warn('Persistencia de Firestore no es compatible con este navegador');
          }
        });
        
        console.log('Firebase Firestore inicializado correctamente.');
        this.syncFromCloud();
      }
    } catch (e) {
      console.error('Error al inicializar Firebase:', e);
    }
  }

  disconnectFirebase() {
    this.firebaseApp = null;
    this.firestore = null;
    console.log('Firebase desconectado.');
  }

  async syncPersonaToCloud(persona) {
    if (!this.firestore) return;
    try {
      await this.firestore.collection('personal').doc(persona.id).set(persona);
    } catch (e) {
      console.error('Error al sincronizar personal con Firebase:', e);
    }
  }

  async syncAsistenciasToCloud(fecha, asistencias) {
    if (!this.firestore) return;
    try {
      await this.firestore.collection('asistencias').doc(fecha).set({
        fecha: fecha,
        registros: asistencias,
        fechaActualizacion: new Date().toISOString()
      });
    } catch (e) {
      console.error('Error al sincronizar asistencias con Firebase:', e);
    }
  }

  // Carga datos desde Firebase y los une con LocalStorage (priorizando Firebase si está activo)
  async syncFromCloud() {
    if (!this.firestore) return;
    try {
      // 1. Sincronizar Personal
      const personalSnapshot = await this.firestore.collection('personal').get();
      if (!personalSnapshot.empty) {
        const cloudPersonal = [];
        personalSnapshot.forEach(doc => {
          cloudPersonal.push(doc.data());
        });
        this.data.personal = cloudPersonal;
      }

      // 2. Sincronizar Asistencias
      const asistenciasSnapshot = await this.firestore.collection('asistencias').get();
      if (!asistenciasSnapshot.empty) {
        asistenciasSnapshot.forEach(doc => {
          const docData = doc.data();
          this.data.asistencias[docData.fecha] = docData.registros;
        });
      }

      this.saveLocal();
      // Disparar evento para que la interfaz se actualice al sincronizar
      window.dispatchEvent(new CustomEvent('db-synced'));
      console.log('Sincronización completa con Firebase exitosa.');
    } catch (e) {
      console.error('Error al descargar datos de Firebase:', e);
    }
  }
}

// Exportar una instancia global
window.db = new DBManager();

/**
 * app.js - Lógica principal del Control de Asistencias
 * U.E. José Rafael Viso Rodríguez
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- ELEMENTOS DEL DOM ---
  const el = {
    // Vistas principales
    appContainer: document.getElementById('app-container'),
    loginView: document.getElementById('login-view'),
    
    // Login y Landing
    btnEntrarDirecto: document.getElementById('btn-entrar-directo'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Tema
    btnThemeToggle: document.getElementById('btn-theme-toggle'),
    themeToggleIcon: document.getElementById('theme-toggle-icon'),
    
    // Navegación
    sidebarLinks: document.querySelectorAll('.sidebar-menu .menu-link'),
    mobileNavLinks: document.querySelectorAll('.mobile-nav .mobile-nav-link'),
    sections: document.querySelectorAll('.view-section'),
    btnLogout: document.getElementById('btn-logout'),
    
    // Perfil
    profileName: document.getElementById('user-profile-name'),
    
    // Logotipo
    logoUploadZone: document.getElementById('logo-upload-zone'),
    logoFileInput: document.getElementById('logo-file'),
    logoPreviews: document.querySelectorAll('.logo-preview-img'),
    
    // Perfil Directivo
    formPerfilDirectivo: document.getElementById('form-perfil-directivo'),
    directivoNombreInput: document.getElementById('directivo-nombre-input'),
    welcomeGreeting: document.getElementById('welcome-greeting'),
    
    // Panel de Asistencias (Dashboard)
    dateInput: document.getElementById('attendance-date'),
    btnPrevDate: document.getElementById('btn-prev-date'),
    btnNextDate: document.getElementById('btn-next-date'),
    roleFilters: document.querySelectorAll('.filter-btn'),
    attendanceTableBody: document.querySelector('#attendance-table tbody'),
    mobileCardsContainer: document.getElementById('mobile-cards-container'),
    btnExportExcel: document.getElementById('btn-export-excel'),
    
    // Tarjetas de Estadísticas
    statTotal: document.getElementById('stat-total'),
    statPresentes: document.getElementById('stat-presentes'),
    statAusentes: document.getElementById('stat-ausentes'),
    statRetardos: document.getElementById('stat-retardos'),
    statEspecial: document.getElementById('stat-especial'),
    
    // CRUD Personal
    personalTableBody: document.querySelector('#personal-table tbody'),
    btnAgregarPersonal: document.getElementById('btn-agregar-personal'),
    
    // Modales
    modalPersonal: document.getElementById('modal-personal'),
    formPersonal: document.getElementById('form-personal'),
    personalModalTitle: document.getElementById('personal-modal-title'),
    personalIdInput: document.getElementById('personal-id'),
    personalCedulaInput: document.getElementById('personal-cedula'),
    personalNombreInput: document.getElementById('personal-nombre'),
    personalCargoSelect: document.getElementById('personal-cargo'),
    personalDptoInput: document.getElementById('personal-departamento'),
    btnCancelarPersonal: document.getElementById('btn-cancelar-personal'),
    
    modalAsistenciaDetalle: document.getElementById('modal-asistencia-detalle'),
    formAsistenciaDetalle: document.getElementById('form-asistencia-detalle'),
    asistenciaNombreText: document.getElementById('asistencia-nombre-det'),
    asistenciaCargoText: document.getElementById('asistencia-cargo-det'),
    asistenciaIdInput: document.getElementById('asistencia-id-det'),
    asistenciaEstadoSelect: document.getElementById('asistencia-estado-det'),
    asistenciaLlegadaInput: document.getElementById('asistencia-llegada-det'),
    asistenciaSalidaInput: document.getElementById('asistencia-salida-det'),
    asistenciaComentarioInput: document.getElementById('asistencia-comentario-det'),
    btnCancelarAsistencia: document.getElementById('btn-cancelar-asistencia'),
    
    // Configuración Firebase
    firebaseToggle: document.getElementById('firebase-enabled'),
    firebaseFields: document.getElementById('firebase-fields'),
    formFirebase: document.getElementById('form-firebase'),
    fbApiKey: document.getElementById('fb-api-key'),
    fbAuthDomain: document.getElementById('fb-auth-domain'),
    fbProjectId: document.getElementById('fb-project-id'),
    fbStorageBucket: document.getElementById('fb-storage-bucket'),
    fbSenderId: document.getElementById('fb-sender-id'),
    fbAppId: document.getElementById('fb-app-id')
  };

  // --- VARIABLES DE ESTADO ---
  let selectedDate = new Date().toISOString().split('T')[0]; // Fecha seleccionada (YYYY-MM-DD)
  let activeRoleFilter = 'Todos'; // Todos, Docente, Obrero, Administrativo
  let currentSession = null;

  // --- INICIALIZACIÓN ---
  const initApp = () => {
    // 0. Aplicar tema guardado
    applyTheme();

    // 1. Cargar fecha actual por defecto
    el.dateInput.value = selectedDate;
    
    // 2. Cargar sesión existente si la hay
    checkSession();
    
    // 3. Cargar logotipo de base de datos
    cargarLogotipo();
    
    // 4. Configurar eventos
    setupEventListeners();
    
    // 5. Cargar configuración de Firebase en el formulario
    cargarConfigFirebase();

    // 6. Cargar nombre de directivo en los campos
    const config = window.db.getConfig();
    const directivoNombre = config.directivoNombre || 'Directivo';
    el.directivoNombreInput.value = directivoNombre;
    el.welcomeGreeting.textContent = `¡Hola, ${directivoNombre}!`;
    el.profileName.textContent = directivoNombre;

    // Renderizar datos iniciales
    if (currentSession) {
      renderDashboard();
      renderPersonal();
    }
  };

  // --- GESTIÓN DE SESIÓN ---
  const checkSession = () => {
    const session = localStorage.getItem('ue_viso_rodriguez_session');
    if (session) {
      currentSession = JSON.parse(session);
      mostrarPanelAdmin();
    } else {
      mostrarLogin();
    }
  };

  const loginDirecto = () => {
    currentSession = { username: 'Directivo', role: 'Administrador' };
    localStorage.setItem('ue_viso_rodriguez_session', JSON.stringify(currentSession));
    mostrarPanelAdmin();
    renderDashboard();
    renderPersonal();
  };

  const logout = () => {
    localStorage.removeItem('ue_viso_rodriguez_session');
    currentSession = null;
    mostrarLogin();
  };

  const applyTheme = () => {
    const currentTheme = localStorage.getItem('ue_viso_theme') || 'light';
    if (currentTheme === 'dark') {
      document.body.classList.add('dark-theme');
      if (el.themeToggleIcon) {
        el.themeToggleIcon.setAttribute('data-lucide', 'sun');
      }
    } else {
      document.body.classList.remove('dark-theme');
      if (el.themeToggleIcon) {
        el.themeToggleIcon.setAttribute('data-lucide', 'moon');
      }
    }
    if (window.lucide) {
      window.lucide.createIcons();
    }
  };

  const toggleTheme = () => {
    const isDark = document.body.classList.contains('dark-theme');
    const newTheme = isDark ? 'light' : 'dark';
    localStorage.setItem('ue_viso_theme', newTheme);
    applyTheme();
  };

  const mostrarPanelAdmin = () => {
    el.loginView.style.display = 'none';
    el.appContainer.style.display = 'flex';
    
    const config = window.db.getConfig();
    const directivoNombre = config.directivoNombre || 'Directivo';
    el.profileName.textContent = directivoNombre;
    el.welcomeGreeting.textContent = `¡Hola, ${directivoNombre}!`;
    
    lucide.createIcons();
  };

  const mostrarLogin = () => {
    el.appContainer.style.display = 'none';
    el.loginView.style.display = 'flex';
  };

  // --- LOGOTIPO PERSISTENTE ---
  const cargarLogotipo = () => {
    const config = window.db.getConfig();
    const logoSrc = config.logo || 'logo.png';
    
    el.logoPreviews.forEach(img => {
      img.src = logoSrc;
      img.style.display = 'block';
    });
    
    // Ocultar placeholders si tenemos logoSrc
    const placeholders = document.querySelectorAll('.logo-placeholder');
    placeholders.forEach(ph => ph.style.display = 'none');
    
    const helpText = document.getElementById('logo-upload-help');
    if (helpText && logoSrc) {
      helpText.style.display = 'none';
    }
  };

  const procesarLogotipo = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Image = e.target.result;
      window.db.saveLogo(base64Image);
      cargarLogotipo();
    };
    reader.readAsDataURL(file);
  };

  // --- NAVEGACIÓN ---
  const switchSection = (targetId) => {
    el.sections.forEach(sec => {
      sec.classList.remove('active');
      if (sec.id === targetId) {
        sec.classList.add('active');
      }
    });

    // Actualizar estados visuales de enlaces en Sidebar y Mobile Nav
    const links = [...el.sidebarLinks, ...el.mobileNavLinks];
    links.forEach(link => {
      link.parentElement.classList.remove('active');
      if (link.getAttribute('data-target') === targetId) {
        link.parentElement.classList.add('active');
      }
    });
  };

  // --- CARGAR CONFIGURACIÓN FIREBASE ---
  const cargarConfigFirebase = () => {
    const config = window.db.getConfig().firebase;
    el.firebaseToggle.checked = config.enabled;
    if (config.enabled) {
      el.firebaseFields.classList.add('active');
    } else {
      el.firebaseFields.classList.remove('active');
    }
    
    el.fbApiKey.value = config.apiKey || '';
    el.fbAuthDomain.value = config.authDomain || '';
    el.fbProjectId.value = config.projectId || '';
    el.fbStorageBucket.value = config.storageBucket || '';
    el.fbSenderId.value = config.messagingSenderId || '';
    el.fbAppId.value = config.appId || '';
  };

  // --- LÓGICA DE ASISTENCIA ---

  // Navegar días
  const cambiarFecha = (dias) => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + dias);
    selectedDate = d.toISOString().split('T')[0];
    el.dateInput.value = selectedDate;
    renderDashboard();
  };

  // Filtrar Roles
  const cambiarFiltroRol = (btn) => {
    el.roleFilters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeRoleFilter = btn.textContent;
    renderDashboard();
  };

  // Calcular y Renderizar Estadísticas del día
  const actualizarEstadisticas = (personalList, registros) => {
    let total = personalList.length;
    let presentes = 0;
    let ausentes = 0;
    let retardos = 0;
    let especiales = 0; // Reposo, Vacaciones, Salida Anticipada

    const regMap = {};
    registros.forEach(r => {
      regMap[r.personalId] = r;
      switch (r.estado) {
        case 'presente': presentes++; break;
        case 'ausente': ausentes++; break;
        case 'retardado': retardos++; break;
        case 'salida_anticipada':
        case 'reposo':
        case 'vacaciones':
          especiales++;
          break;
      }
    });

    // Los inactivos o sin registro se toman como ausentes
    const sinReg = personalList.filter(p => !regMap[p.id]);
    ausentes += sinReg.length;

    el.statTotal.textContent = total;
    el.statPresentes.textContent = presentes;
    el.statAusentes.textContent = ausentes;
    el.statRetardos.textContent = retardos;
    el.statEspecial.textContent = especiales;
  };

  // Renderizar Dashboard
  const renderDashboard = () => {
    const personal = window.db.getPersonal(false); // Solo activos
    const registros = window.db.getAsistenciasPorFecha(selectedDate);
    
    // Filtrar lista según el cargo seleccionado
    let personalFiltrado = personal;
    if (activeRoleFilter !== 'Todos') {
      personalFiltrado = personal.filter(p => p.cargo === activeRoleFilter);
    }

    // Actualizar Estadísticas con el personal filtrado actual
    actualizarEstadisticas(personalFiltrado, registros);

    // Mapear asistencias registradas
    const registroMap = {};
    registros.forEach(r => {
      registroMap[r.personalId] = r;
    });

    // Renderizar vistas (Desktop y Móvil)
    el.attendanceTableBody.innerHTML = '';
    el.mobileCardsContainer.innerHTML = '';

    if (personalFiltrado.length === 0) {
      const filaVacia = `<tr><td colspan="5" style="text-align: center; color: var(--text-light); padding: 30px;">Ningún personal registrado para esta categoría.</td></tr>`;
      el.attendanceTableBody.innerHTML = filaVacia;
      el.mobileCardsContainer.innerHTML = `<div style="text-align: center; color: var(--text-light); padding: 30px;">Ningún personal registrado.</div>`;
      return;
    }

    personalFiltrado.forEach(p => {
      const reg = registroMap[p.id] || { estado: 'pendiente', horaLlegada: '', horaSalida: '', comentario: '' };
      
      // Renderizar Fila de Tabla (Desktop)
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="user-cell">
            <div class="user-cell-avatar">${obtenerIniciales(p.nombre)}</div>
            <div class="user-cell-info">
              <span class="user-cell-name">${p.nombre}</span>
              <span class="user-cell-meta">${p.cedula}</span>
            </div>
          </div>
        </td>
        <td>
          <span style="font-weight:600; font-size:13px; color:var(--text-muted);">${p.cargo}</span>
          <br>
          <span style="font-size:11px; color:var(--text-light);">${p.departamento}</span>
        </td>
        <td>
          <span class="badge badge-${reg.estado}">
            ${obtenerBadgeEstadoText(reg.estado)}
          </span>
        </td>
        <td>
          <div style="font-weight: 500;">
            ${reg.horaLlegada ? `<i class="lucide-icon" data-lucide="arrow-down-right" style="color:var(--color-presente); vertical-align:middle; width:14px;"></i> ${reg.horaLlegada}` : '-'}
            ${reg.horaSalida ? ` &nbsp;|&nbsp; <i class="lucide-icon" data-lucide="arrow-up-right" style="color:var(--color-ausente); vertical-align:middle; width:14px;"></i> ${reg.horaSalida}` : ''}
          </div>
          <div style="font-size: 11px; color: var(--text-light); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${reg.comentario || ''}
          </div>
        </td>
        <td>
          <div class="action-buttons-cell">
            <button class="btn-action btn-mark-presente ${reg.estado === 'presente' ? 'active-presente' : ''}" data-id="${p.id}">
              <i data-lucide="check" style="width: 16px; height: 16px;"></i> Presente
            </button>
            <button class="btn-action btn-mark-ausente ${reg.estado === 'ausente' ? 'active-ausente' : ''}" data-id="${p.id}">
              <i data-lucide="x" style="width: 16px; height: 16px;"></i> Ausente
            </button>
            <button class="btn-icon btn-detalles-asistencia" data-id="${p.id}" title="Detalles y otros estados">
              <i data-lucide="more-horizontal" style="width: 16px; height: 16px;"></i>
            </button>
          </div>
        </td>
      `;
      el.attendanceTableBody.appendChild(tr);

      // Renderizar Tarjeta (Móvil)
      const mobileCard = document.createElement('div');
      mobileCard.className = 'mobile-card';
      mobileCard.innerHTML = `
        <div class="mobile-card-header">
          <div>
            <h4 style="color: var(--primary-dark); font-size:15px;">${p.nombre}</h4>
            <span style="font-size:11px; color:var(--text-light);">${p.cedula} | ${p.cargo}</span>
          </div>
          <span class="badge badge-${reg.estado}">${obtenerBadgeEstadoText(reg.estado)}</span>
        </div>
        <div class="mobile-card-body">
          <div class="mobile-card-row">
            <span class="mobile-card-label">Horario:</span>
            <span class="mobile-card-value">${reg.horaLlegada || '-'}${reg.horaSalida ? ' a ' + reg.horaSalida : ''}</span>
          </div>
          ${reg.comentario ? `
          <div class="mobile-card-row">
            <span class="mobile-card-label">Obs:</span>
            <span class="mobile-card-value" style="font-weight:normal; font-style:italic;">${reg.comentario}</span>
          </div>` : ''}
        </div>
        <div class="mobile-card-actions">
          <button class="btn-action btn-mark-presente ${reg.estado === 'presente' ? 'active-presente' : ''}" data-id="${p.id}" style="justify-content:center;">
            <i data-lucide="check" style="width:16px;"></i> Presente
          </button>
          <button class="btn-action btn-mark-ausente ${reg.estado === 'ausente' ? 'active-ausente' : ''}" data-id="${p.id}" style="justify-content:center;">
            <i data-lucide="x" style="width:16px;"></i> Ausente
          </button>
          <button class="btn-icon btn-detalles-asistencia" data-id="${p.id}">
            <i data-lucide="more-horizontal" style="width:16px;"></i>
          </button>
        </div>
      `;
      el.mobileCardsContainer.appendChild(mobileCard);
    });

    // Activar iconos Lucide
    lucide.createIcons();
    setupAsistenciaActions();
  };

  // Configurar eventos click para marcar asistencia rápida
  const setupAsistenciaActions = () => {
    // Botones de Presente Rápido
    document.querySelectorAll('.btn-mark-presente').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const hoyStr = new Date().toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: false });
        const regExistente = window.db.getAsistenciasPorFecha(selectedDate).find(r => r.personalId === id);
        
        const registro = {
          personalId: id,
          estado: 'presente',
          horaLlegada: regExistente && regExistente.horaLlegada ? regExistente.horaLlegada : '07:00',
          horaSalida: regExistente ? regExistente.horaSalida : '',
          comentario: regExistente ? regExistente.comentario : ''
        };
        window.db.guardarAsistenciaUnitaria(selectedDate, registro);
        renderDashboard();
      });
    });

    // Botones de Ausente Rápido
    document.querySelectorAll('.btn-mark-ausente').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const regExistente = window.db.getAsistenciasPorFecha(selectedDate).find(r => r.personalId === id);
        
        const registro = {
          personalId: id,
          estado: 'ausente',
          horaLlegada: '',
          horaSalida: '',
          comentario: regExistente && regExistente.comentario ? regExistente.comentario : ''
        };
        window.db.guardarAsistenciaUnitaria(selectedDate, registro);
        renderDashboard();
      });
    });

    // Botones de Más Detalles
    document.querySelectorAll('.btn-detalles-asistencia').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        abrirAsistenciaModal(id);
      });
    });
  };

  // Abrir Modal de Asistencia Detallada
  const abrirAsistenciaModal = (personalId) => {
    const persona = window.db.getPersonal(true).find(p => p.id === personalId);
    if (!persona) return;

    const asistencias = window.db.getAsistenciasPorFecha(selectedDate);
    const reg = asistencias.find(a => a.personalId === personalId) || {
      estado: 'pendiente',
      horaLlegada: '',
      horaSalida: '',
      comentario: ''
    };

    el.asistenciaNombreText.textContent = persona.nombre;
    el.asistenciaCargoText.textContent = `${persona.cargo} | ${persona.departamento}`;
    el.asistenciaIdInput.value = personalId;
    el.asistenciaEstadoSelect.value = reg.estado === 'pendiente' ? 'presente' : reg.estado;
    el.asistenciaLlegadaInput.value = reg.horaLlegada || '';
    el.asistenciaSalidaInput.value = reg.horaSalida || '';
    el.asistenciaComentarioInput.value = reg.comentario || '';

    // Manejar inputs activos según el estado
    toggleHorasInput(el.asistenciaEstadoSelect.value);

    el.modalAsistenciaDetalle.classList.add('active');
  };

  const toggleHorasInput = (estado) => {
    if (estado === 'ausente' || estado === 'reposo' || estado === 'vacaciones') {
      el.asistenciaLlegadaInput.disabled = true;
      el.asistenciaSalidaInput.disabled = true;
      el.asistenciaLlegadaInput.value = '';
      el.asistenciaSalidaInput.value = '';
    } else {
      el.asistenciaLlegadaInput.disabled = false;
      el.asistenciaSalidaInput.disabled = false;
      
      // Si está habilitado y está vacío, proponer por defecto
      if (!el.asistenciaLlegadaInput.value) el.asistenciaLlegadaInput.value = '07:00';
    }
  };

  el.asistenciaEstadoSelect.addEventListener('change', (e) => {
    toggleHorasInput(e.target.value);
  });

  // --- CRUD PERSONAL INTERFAZ ---
  const renderPersonal = () => {
    const personal = window.db.getPersonal(true); // Incluir inactivos para control total
    el.personalTableBody.innerHTML = '';

    if (personal.length === 0) {
      el.personalTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-light); padding: 30px;">No hay personal registrado en el sistema.</td></tr>`;
      return;
    }

    personal.forEach(p => {
      const tr = document.createElement('tr');
      tr.style.opacity = p.activo ? '1' : '0.5';
      tr.innerHTML = `
        <td>
          <div style="font-weight: 600; color: var(--text-main);">${p.nombre}</div>
          <div style="font-size: 11px; color: var(--text-light);">${p.id}</div>
        </td>
        <td style="font-weight: 500;">${p.cedula}</td>
        <td>
          <span class="badge" style="background-color: var(--primary-light); color: var(--primary); font-weight:600;">
            ${p.cargo}
          </span>
        </td>
        <td style="color: var(--text-muted); font-size:13px;">${p.departamento}</td>
        <td>
          <div class="action-buttons-cell">
            ${p.activo ? `
              <button class="btn-icon btn-edit-personal" data-id="${p.id}" title="Editar">
                <i data-lucide="edit-2" style="width: 16px; height: 16px;"></i>
              </button>
              <button class="btn-icon btn-delete-personal" data-id="${p.id}" title="Desactivar" style="color: var(--color-ausente);">
                <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
              </button>
            ` : `
              <button class="btn-secondary btn-reactivate-personal" data-id="${p.id}" style="padding: 4px 8px; font-size: 11px;">
                Reactivar
              </button>
            `}
          </div>
        </td>
      `;
      el.personalTableBody.appendChild(tr);
    });

    lucide.createIcons();
    setupPersonalActions();
  };

  const setupPersonalActions = () => {
    // Editar Personal
    document.querySelectorAll('.btn-edit-personal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const persona = window.db.getPersonal(true).find(p => p.id === id);
        if (!persona) return;

        el.personalModalTitle.textContent = 'Editar Personal';
        el.personalIdInput.value = persona.id;
        el.personalCedulaInput.value = persona.cedula;
        el.personalNombreInput.value = persona.nombre;
        el.personalCargoSelect.value = persona.cargo;
        el.personalDptoInput.value = persona.departamento;

        el.modalPersonal.classList.add('active');
      });
    });

    // Desactivar Personal
    document.querySelectorAll('.btn-delete-personal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const persona = window.db.getPersonal(true).find(p => p.id === id);
        if (confirm(`¿Seguro que desea desactivar a ${persona.nombre}? Sus asistencias pasadas se mantendrán, pero ya no aparecerá en el listado diario.`)) {
          window.db.deletePersonal(id);
          renderPersonal();
          renderDashboard();
        }
      });
    });

    // Reactivar Personal
    document.querySelectorAll('.btn-reactivate-personal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        window.db.updatePersonal(id, { activo: true });
        renderPersonal();
        renderDashboard();
      });
    });
  };

  // --- CONTROL DE EVENTOS (EVENT LISTENERS) ---
  const setupEventListeners = () => {
    // 1. Manejo del Login (Entrar Directo)
    if (el.btnEntrarDirecto) {
      el.btnEntrarDirecto.addEventListener('click', () => {
        loginDirecto();
      });
    }

    // Manejo de Tema (Modo Claro/Oscuro)
    if (el.btnThemeToggle) {
      el.btnThemeToggle.addEventListener('click', toggleTheme);
    }

    // Manejo de pestañas de la landing page
    if (el.tabBtns) {
      el.tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const targetTab = e.currentTarget.getAttribute('data-tab');
          
          // Cambiar clase activa en los botones
          el.tabBtns.forEach(b => b.classList.remove('active'));
          e.currentTarget.classList.add('active');
          
          // Cambiar clase activa en los contenidos
          el.tabContents.forEach(c => {
            c.classList.remove('active');
            if (c.id === `tab-${targetTab}`) {
              c.classList.add('active');
            }
          });
        });
      });
    }

    el.btnLogout.addEventListener('click', logout);

    // 2. Carga de Logotipo
    el.logoUploadZone.addEventListener('click', () => el.logoFileInput.click());
    el.logoFileInput.addEventListener('change', (e) => {
      procesarLogotipo(e.target.files[0]);
    });

    // Drag and drop del Logotipo
    el.logoUploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.logoUploadZone.style.borderColor = 'var(--primary)';
      el.logoUploadZone.style.backgroundColor = 'var(--primary-light)';
    });

    el.logoUploadZone.addEventListener('dragleave', () => {
      el.logoUploadZone.style.borderColor = 'var(--border-color)';
      el.logoUploadZone.style.backgroundColor = 'var(--bg-app)';
    });

    el.logoUploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      el.logoUploadZone.style.borderColor = 'var(--border-color)';
      el.logoUploadZone.style.backgroundColor = 'var(--bg-app)';
      if (e.dataTransfer.files.length > 0) {
        procesarLogotipo(e.dataTransfer.files[0]);
      }
    });

    // 3. Navegación entre Vistas
    const links = [...el.sidebarLinks, ...el.mobileNavLinks];
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = e.currentTarget.getAttribute('data-target');
        switchSection(target);
      });
    });

    // 4. Controles de Fecha (Asistencias)
    el.dateInput.addEventListener('change', (e) => {
      selectedDate = e.target.value;
      renderDashboard();
    });

    el.btnPrevDate.addEventListener('click', () => cambiarFecha(-1));
    el.btnNextDate.addEventListener('click', () => cambiarFecha(1));

    // Filtros de Roles
    el.roleFilters.forEach(btn => {
      btn.addEventListener('click', (e) => cambiarFiltroRol(e.currentTarget));
    });

    // Exportación a Excel
    el.btnExportExcel.addEventListener('click', () => {
      const personal = window.db.getPersonal(false);
      const registros = window.db.getAsistenciasPorFecha(selectedDate);
      
      let personalFiltrado = personal;
      if (activeRoleFilter !== 'Todos') {
        personalFiltrado = personal.filter(p => p.cargo === activeRoleFilter);
      }
      
      window.ExcelExporter.exportarAsistenciaDiaria(selectedDate, personalFiltrado, registros);
    });

    // 5. CRUD Personal Modales y Envíos
    el.btnAgregarPersonal.addEventListener('click', () => {
      el.personalModalTitle.textContent = 'Registrar Nuevo Personal';
      el.personalIdInput.value = '';
      el.formPersonal.reset();
      el.modalPersonal.classList.add('active');
    });

    el.btnCancelarPersonal.addEventListener('click', () => {
      el.modalPersonal.classList.remove('active');
    });

    el.formPersonal.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = el.personalIdInput.value;
      const datos = {
        cedula: el.personalCedulaInput.value.trim(),
        nombre: el.personalNombreInput.value.trim(),
        cargo: el.personalCargoSelect.value,
        departamento: el.personalDptoInput.value.trim()
      };

      if (id) {
        // Actualizar
        window.db.updatePersonal(id, datos);
      } else {
        // Crear
        window.db.addPersonal(datos);
      }

      el.modalPersonal.classList.remove('active');
      renderPersonal();
      renderDashboard();
    });

    // 6. Guardar Asistencia Detallada
    el.btnCancelarAsistencia.addEventListener('click', () => {
      el.modalAsistenciaDetalle.classList.remove('active');
    });

    el.formAsistenciaDetalle.addEventListener('submit', (e) => {
      e.preventDefault();
      const personalId = el.asistenciaIdInput.value;
      const registro = {
        personalId: personalId,
        estado: el.asistenciaEstadoSelect.value,
        horaLlegada: el.asistenciaLlegadaInput.value,
        horaSalida: el.asistenciaSalidaInput.value,
        comentario: el.asistenciaComentarioInput.value.trim()
      };

      window.db.guardarAsistenciaUnitaria(selectedDate, registro);
      el.modalAsistenciaDetalle.classList.remove('active');
      renderDashboard();
    });

    // 7. Configuración Firebase
    el.firebaseToggle.addEventListener('change', (e) => {
      if (e.target.checked) {
        el.firebaseFields.classList.add('active');
      } else {
        el.firebaseFields.classList.remove('active');
      }
    });

    el.formFirebase.addEventListener('submit', (e) => {
      e.preventDefault();
      const enabled = el.firebaseToggle.checked;
      const fbConfig = {
        enabled: enabled,
        apiKey: el.fbApiKey.value.trim(),
        authDomain: el.fbAuthDomain.value.trim(),
        projectId: el.fbProjectId.value.trim(),
        storageBucket: el.fbStorageBucket.value.trim(),
        messagingSenderId: el.fbSenderId.value.trim(),
        appId: el.fbAppId.value.trim()
      };

      window.db.saveConfig({ firebase: fbConfig });
      alert(enabled ? 'Sincronización en la Nube Activada e Inicializada.' : 'Sincronización en la Nube Desactivada.');
    });

    // 8. Modificar Nombre de Directivo
    el.formPerfilDirectivo.addEventListener('submit', (e) => {
      e.preventDefault();
      const nuevoNombre = el.directivoNombreInput.value.trim();
      if (!nuevoNombre) return;

      window.db.saveConfig({ directivoNombre: nuevoNombre });

      // Actualizar en caliente
      el.welcomeGreeting.textContent = `¡Hola, ${nuevoNombre}!`;
      el.profileName.textContent = nuevoNombre;

      alert(`Nombre guardado con éxito. Ahora se mostrará: "${nuevoNombre}"`);
    });

    // 9. Escuchar evento de base de datos sincronizada desde la nube
    window.addEventListener('db-synced', () => {
      renderDashboard();
      renderPersonal();
      cargarLogotipo();
      cargarConfigFirebase();
      
      const config = window.db.getConfig();
      const directivoNombre = config.directivoNombre || 'Directivo';
      el.directivoNombreInput.value = directivoNombre;
      el.welcomeGreeting.textContent = `¡Hola, ${directivoNombre}!`;
      el.profileName.textContent = directivoNombre;
    });
  };

  // --- FUNCIONES DE UTILIDAD (HELPERS) ---
  const obtenerIniciales = (nombre) => {
    if (!nombre) return 'P';
    // Quitar prefijos comunes de profesores/licenciados
    const nombreLimpio = nombre.replace(/^(Prof\.|Lcda\.|Lcdo\.|Dr\.|Dra\.)\s+/i, '');
    const partes = nombreLimpio.split(' ');
    if (partes.length >= 2) {
      return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return partes[0].substring(0, 2).toUpperCase();
  };

  const obtenerBadgeEstadoText = (estado) => {
    const estados = {
      'presente': 'Presente',
      'ausente': 'Ausente',
      'retardado': 'Retardo',
      'salida_anticipada': 'Salida Anticipada',
      'reposo': 'Reposo',
      'vacaciones': 'Vacaciones',
      'pendiente': 'Pendiente'
    };
    return estados[estado] || 'Pendiente';
  };

  // Iniciar la aplicación
  initApp();
});

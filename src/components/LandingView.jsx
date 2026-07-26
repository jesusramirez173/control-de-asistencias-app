import React, { useState } from 'react';
import { CalendarCheck, Compass, Eye, LogIn } from 'lucide-react';

export const LandingView = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState('historia');

  return (
    <div className="login-view">
      <div className="landing-container">
        
        {/* Lado Izquierdo: Reseña e Historia Escolar */}
        <div className="landing-info-card">
          <div className="landing-header">
            <div className="landing-logo-wrapper">
              <img src="/logo.png" alt="Escudo U.E. José Rafael Viso Rodríguez" />
            </div>
            <div className="landing-title-area">
              <h2>U.E. José Rafael Viso Rodríguez</h2>
              <p className="landing-tagline">Calabozo, Estado Guárico — Fundada en 1967</p>
            </div>
          </div>

          <div className="landing-tabs">
            <button 
              className={`tab-btn ${activeTab === 'historia' ? 'active' : ''}`}
              onClick={() => setActiveTab('historia')}
            >
              Reseña Histórica
            </button>
            <button 
              className={`tab-btn ${activeTab === 'mision' ? 'active' : ''}`}
              onClick={() => setActiveTab('mision')}
            >
              Misión y Visión
            </button>
          </div>

          {activeTab === 'historia' ? (
            <div className="tab-content">
              <h3>Reseña Histórica</h3>
              <p>La institución fue fundada el <strong>1º de octubre de 1967</strong> por el Ejecutivo Nacional durante la presidencia del Dr. Raúl Leoni. Su nombre rinde homenaje a <strong>José Rafael Viso Rodríguez</strong> (1885-1968), ilustre figura de la región, destacado historiador, escritor y primer cronista oficial de Calabozo.</p>
              <p>Bajo la dirección fundadora de la maestra Lucila Montenegro de Rodríguez, el plantel comenzó sus funciones con una plantilla de cinco docentes y una dirección. Para el año escolar 1968-1969, la matrícula ascendió a 328 alumnos distribuidos en seis aulas.</p>
              <p>Desde sus inicios, la institución se ha consolidado en la comunidad como un centro académico, cultural y deportivo de gran relevancia en Guárico.</p>
            </div>
          ) : (
            <div className="tab-content">
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Compass size={20} color="var(--ven-yellow)" /> Misión
                </h3>
                <p>Desarrollo pleno e integral del educando (intelectual, afectivo, moral), fomentando valores éticos, sentido de pertenencia y convivencia democrática.</p>
              </div>
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Eye size={20} color="var(--ven-red)" /> Visión
                </h3>
                <p>Ser una escuela modelo de excelencia académica, comprometida con el desarrollo comunitario, la ciencia, la cultura y los valores cívicos.</p>
              </div>
            </div>
          )}
        </div>

        {/* Lado Derecho: Acceso */}
        <div className="landing-login-box">
          <div className="glass-access-card">
            <div className="access-icon-wrapper">
              <CalendarCheck className="access-icon" />
            </div>
            <h3>Control de Asistencias</h3>
            <p>Módulo de registro y control del personal docente, obrero y administrativo.</p>

            <button className="btn-entrar-glow" onClick={onLogin}>
              <LogIn size={20} />
              Entrar al Sistema
            </button>

            <div className="institution-meta">
              <span>U.E. José Rafael Viso Rodríguez</span>
              <span>Calabozo, Venezuela</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

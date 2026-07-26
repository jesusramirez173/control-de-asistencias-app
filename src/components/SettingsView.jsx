import React, { useState } from 'react';
import { Save, Upload, Database, Moon, Sun, CheckCircle } from 'lucide-react';

export const SettingsView = ({ 
  config, 
  onSaveConfig, 
  isDarkTheme, 
  toggleTheme 
}) => {
  const [directivoNombre, setDirectivoNombre] = useState(config.directivoNombre || 'Directivo');
  const [logoPreview, setLogoPreview] = useState(config.logo || '/logo.png');
  const [fbEnabled, setFbEnabled] = useState(config.firebase?.enabled || false);
  const [fbApiKey, setFbApiKey] = useState(config.firebase?.apiKey || '');
  const [fbAuthDomain, setFbAuthDomain] = useState(config.firebase?.authDomain || '');
  const [fbProjectId, setFbProjectId] = useState(config.firebase?.projectId || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoPreview(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitProfile = (e) => {
    e.preventDefault();
    onSaveConfig({
      directivoNombre,
      logo: logoPreview,
      firebase: {
        enabled: fbEnabled,
        apiKey: fbApiKey,
        authDomain: fbAuthDomain,
        projectId: fbProjectId
      }
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <section className="view-section active">
      <div className="view-header">
        <div className="view-title-container">
          <h1>Configuración del Sistema</h1>
          <p>Ajustes del directivo, personalización institucional y sincronización</p>
        </div>
      </div>

      {savedSuccess && (
        <div style={{
          background: 'var(--bg-presente)',
          color: 'var(--color-presente)',
          border: '1px solid var(--border-presente)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 600
        }}>
          <CheckCircle size={20} />
          Configuración guardada exitosamente.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        
        {/* Perfil del Directivo y Logo */}
        <div className="table-container" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Perfil Institucional
          </h3>

          <form onSubmit={handleSubmitProfile}>
            <div className="form-group">
              <label>Nombre del Directivo / Responsable</label>
              <input 
                type="text"
                value={directivoNombre}
                onChange={(e) => setDirectivoNombre(e.target.value)}
                placeholder="Ej. Prof. María Rodríguez"
              />
            </div>

            <div className="form-group">
              <label>Logo Institucional</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: '#f1f5f9',
                  border: '2px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <img src={logoPreview} alt="Preview Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                  <Upload size={16} /> Subir Imagen
                  <input type="file" accept="image/*" onChange={handleLogoChange} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            <div style={{ marginTop: '24px' }}>
              <button type="submit" className="btn-primary">
                <Save size={18} /> Guardar Perfil
              </button>
            </div>
          </form>
        </div>

        {/* Tema y Apariencia */}
        <div className="table-container" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Apariencia de la App
          </h3>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Cambia entre el modo claro y el modo oscuro para mayor comodidad de lectura.
          </p>

          <button 
            className="btn-secondary"
            onClick={toggleTheme}
            style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
          >
            {isDarkTheme ? <Sun size={20} color="var(--ven-yellow)" /> : <Moon size={20} />}
            <span>{isDarkTheme ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}</span>
          </button>
        </div>

        {/* Configuración de Sincronización Firebase */}
        <div className="table-container" style={{ padding: '24px', gridColumn: '1 / -1' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={20} color="var(--primary)" /> Sincronización en la Nube (Firebase Firestore)
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Conecta la aplicación a Firebase para respaldar las asistencias en tiempo real entre múltiples dispositivos Android y computadoras.
          </p>

          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
            <input 
              type="checkbox" 
              id="fb-toggle"
              checked={fbEnabled} 
              onChange={(e) => setFbEnabled(e.target.checked)}
              style={{ width: '20px', height: '20px' }}
            />
            <label htmlFor="fb-toggle" style={{ cursor: 'pointer', margin: 0 }}>Habilitar Sincronización Firebase</label>
          </div>

          {fbEnabled && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginTop: '16px' }}>
              <div className="form-group">
                <label>API Key</label>
                <input type="text" value={fbApiKey} onChange={(e) => setFbApiKey(e.target.value)} placeholder="AIzaSy..." />
              </div>
              <div className="form-group">
                <label>Auth Domain</label>
                <input type="text" value={fbAuthDomain} onChange={(e) => setFbAuthDomain(e.target.value)} placeholder="proyecto.firebaseapp.com" />
              </div>
              <div className="form-group">
                <label>Project ID</label>
                <input type="text" value={fbProjectId} onChange={(e) => setFbProjectId(e.target.value)} placeholder="mi-proyecto-id" />
              </div>
            </div>
          )}
        </div>

      </div>
    </section>
  );
};

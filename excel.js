/**
 * excel.js - Módulo de exportación a Excel para el Control de Asistencias
 * Genera y descarga un archivo .xlsx formateado con las asistencias diarias y estadísticas.
 */

class ExcelExporter {
  static exportarAsistenciaDiaria(fecha, personal, registros) {
    if (typeof XLSX === 'undefined') {
      alert('La librería para exportar a Excel no se ha cargado. Por favor, revisa tu conexión a internet.');
      return;
    }

    // Formatear la fecha para mostrar (DD/MM/YYYY) y para el nombre del archivo
    const partesFecha = fecha.split('-');
    const fechaFormateada = `${partesFecha[2]}/${partesFecha[1]}/${partesFecha[0]}`;
    
    // Estadísticas
    let total = personal.length;
    let presentes = 0;
    let ausentes = 0;
    let retardos = 0;
    let anticipadas = 0;
    let reposos = 0;
    let vacaciones = 0;

    // Mapear registros de asistencia por ID de personal
    const registroMap = {};
    registros.forEach(r => {
      registroMap[r.personalId] = r;
      
      switch (r.estado) {
        case 'presente': presentes++; break;
        case 'ausente': ausentes++; break;
        case 'retardado': retardos++; break;
        case 'salida_anticipada': anticipadas++; break;
        case 'reposo': reposos++; break;
        case 'vacaciones': vacaciones++; break;
      }
    });
    
    // El resto se considera ausente si no tiene registro
    const personalSinRegistro = personal.filter(p => !registroMap[p.id]);
    ausentes += personalSinRegistro.length;

    // Crear la estructura de datos para el Excel (Matriz de arreglos)
    const datos = [
      ['U.E. JOSE RAFAEL VISO RODRIGUEZ'],
      ['CONTROL DIARIO DE ASISTENCIA DE PERSONAL'],
      [`Fecha del Reporte: ${fechaFormateada}`],
      [], // Fila en blanco
      ['RESUMEN DE ASISTENCIA'],
      ['Categoría', 'Cantidad', 'Porcentaje'],
      ['Presentes (Llegaron)', presentes, `${total > 0 ? Math.round((presentes/total)*100) : 0}%`],
      ['Ausentes (No llegaron)', ausentes, `${total > 0 ? Math.round((ausentes/total)*100) : 0}%`],
      ['Retardos', retardos, `${total > 0 ? Math.round((retardos/total)*100) : 0}%`],
      ['Salidas Anticipadas', anticipadas, `${total > 0 ? Math.round((anticipadas/total)*100) : 0}%`],
      ['Reposos Médicos', reposos, `${total > 0 ? Math.round((reposos/total)*100) : 0}%`],
      ['Vacaciones', vacaciones, `${total > 0 ? Math.round((vacaciones/total)*100) : 0}%`],
      ['Personal Total Registrado', total, '100%'],
      [], // Fila en blanco
      ['DETALLE DE ASISTENCIA DE PERSONAL'],
      [
        'Cédula', 
        'Nombre y Apellido', 
        'Cargo/Rol', 
        'Departamento/Área', 
        'Estado de Asistencia', 
        'Hora Llegada', 
        'Hora Salida', 
        'Observaciones / Comentarios'
      ]
    ];

    // Mapeo de estados legibles para humanos
    const estadosHumanos = {
      'presente': 'Presente',
      'ausente': 'Ausente',
      'retardado': 'Retardo',
      'salida_anticipada': 'Salida Anticipada',
      'reposo': 'Reposo Médico',
      'vacaciones': 'Vacaciones'
    };

    // Agregar el personal y sus asistencias a la tabla
    personal.forEach(p => {
      const reg = registroMap[p.id] || { estado: 'ausente', horaLlegada: '', horaSalida: '', comentario: 'Sin registro' };
      
      datos.push([
        p.cedula,
        p.nombre,
        p.cargo,
        p.departamento,
        estadosHumanos[reg.estado] || 'Ausente',
        reg.horaLlegada || '-',
        reg.horaSalida || '-',
        reg.comentario || ''
      ]);
    });

    // Crear libro de trabajo (Workbook) y hoja de cálculo (Worksheet)
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(datos);

    // Ajustar anchos de columnas para mejor visualización
    const colWidths = [
      { wch: 15 }, // Cédula
      { wch: 30 }, // Nombre y Apellido
      { wch: 15 }, // Cargo
      { wch: 25 }, // Departamento
      { wch: 20 }, // Estado
      { wch: 15 }, // Hora Llegada
      { wch: 15 }, // Hora Salida
      { wch: 35 }  // Comentario
    ];
    ws['!cols'] = colWidths;

    // Añadir la hoja al libro
    XLSX.utils.book_append_sheet(wb, ws, `Asistencia_${fecha}`);

    // Descargar el archivo Excel
    const nombreArchivo = `Asistencia_Viso_Rodriguez_${fecha}.xlsx`;
    XLSX.writeFile(wb, nombreArchivo);
  }
}

window.ExcelExporter = ExcelExporter;

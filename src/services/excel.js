/**
 * src/services/excel.js - Generador de Reportes Excel (.xlsx)
 * U.E. José Rafael Viso Rodríguez
 */
import * as XLSX from 'xlsx';

export const exportarAsistenciaExcel = (fecha, listaAsistencia, directivoNombre = 'Directivo') => {
  try {
    const dataFormatted = listaAsistencia.map((item, index) => ({
      'N°': index + 1,
      'Cédula': item.cedula,
      'Nombre y Apellido': item.nombre,
      'Cargo / Función': item.cargo,
      'Departamento / Grado': item.departamento,
      'Estado Asistencia': item.estado.toUpperCase(),
      'Hora Llegada': item.horaLlegada || '-',
      'Hora Salida': item.horaSalida || '-',
      'Observaciones': item.comentario || ''
    }));

    // Crear libro de trabajo
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(dataFormatted);

    // Ajustar ancho de columnas
    ws['!cols'] = [
      { wch: 5 },   // N°
      { wch: 15 },  // Cédula
      { wch: 32 },  // Nombre
      { wch: 18 },  // Cargo
      { wch: 30 },  // Departamento
      { wch: 18 },  // Estado
      { wch: 14 },  // Llegada
      { wch: 14 },  // Salida
      { wch: 35 }   // Observaciones
    ];

    XLSX.utils.book_append_sheet(wb, ws, `Asistencia_${fecha}`);

    // Descargar archivo
    const fileName = `Control_Asistencia_Viso_Rodriguez_${fecha}.xlsx`;
    XLSX.writeFile(wb, fileName);

    return true;
  } catch (error) {
    console.error('Error al exportar a Excel:', error);
    alert('No se pudo generar el archivo Excel. Revisa la consola para más detalles.');
    return false;
  }
};

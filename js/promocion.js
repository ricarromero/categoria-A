/**
 * Partidos de promoción entre categorías (programa oficial de la Liga).
 * Si empatan, gana el equipo de la categoría más alta (Art. 9° de los reglamentos A y B): no hay penales.
 * Resultados en vivo: /cargar, pestaña "Promo" (clave P|promocion|n|local|visitante).
 */
window.LIGA_PROMOCION = {
  temporada: 2026,
  informe: 'Programa de promoción A · B · C (martes 22/12)',
  nota: 'En caso de empate tiene ventaja deportiva el equipo de mayor categoría.',
  partidos: [
    { n: 1, local: 'Cátedra FC', catL: 'C', visitante: 'Inter', catV: 'B', dia: 'Martes 22/12', fecha: '2026-12-22', hora: '20:00', cancha: 'Cancha de Fútbol', golesL: null, golesV: null },
    { n: 2, local: 'Newcauce', catL: 'C', visitante: 'Geología', catV: 'B', dia: 'Martes 22/12', fecha: '2026-12-22', hora: '21:20', cancha: 'Cancha de Fútbol', golesL: null, golesV: null },
    { n: 3, local: 'Al Costado', catL: 'B', visitante: 'Celtic', catV: 'A', dia: 'Martes 22/12', fecha: '2026-12-22', hora: '22:40', cancha: 'Cancha de Fútbol', golesL: null, golesV: null }
  ]
};

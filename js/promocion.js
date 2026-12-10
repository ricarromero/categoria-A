/**
 * Partidos de promoción entre categorías (programa oficial de la Liga).
 * Si empatan, gana el equipo de la categoría más alta (Art. 9° de los reglamentos A y B): no hay penales.
 * Resultados en vivo: /cargar, pestaña "Promo" (clave P|promocion|n|local|visitante).
 */
window.LIGA_PROMOCION = {
  temporada: 2026,
  informe: 'Programa de promoción A · B · C',
  nota: 'En caso de empate tiene ventaja deportiva el equipo de mayor categoría.',
  partidos: [
    { n: 1, local: 'Bonus Track', catL: 'C', visitante: 'Inter', catV: 'B', dia: 'Sábado 12/12', fecha: '2026-12-12', hora: '10:00', cancha: 'Cancha de Fútbol', golesL: null, golesV: null },
    { n: 2, local: 'Cátedra FC', catL: 'C', visitante: 'Geología', catV: 'B', dia: 'Sábado 12/12', fecha: '2026-12-12', hora: '11:20', cancha: 'Cancha de Fútbol', golesL: null, golesV: null },
    { n: 3, local: 'Al Costado o Necaxa', catL: 'B', definir: 'Juega Necaxa si pierde la superfinal de la B ante Central; si Necaxa gana, juega Al Costado.', visitante: 'Celtic', catV: 'A', dia: 'Sábado 12/12', fecha: '2026-12-12', hora: '12:40', cancha: 'Cancha de Fútbol', golesL: null, golesV: null }
  ]
};

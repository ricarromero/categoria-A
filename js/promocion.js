/**
 * Partidos de promoción entre categorías (programa oficial de la Liga).
 * Si empatan, gana el equipo de la categoría más alta (Art. 9° de los reglamentos A y B): no hay penales.
 * Resultados en vivo: /cargar, pestaña "Promo" (clave P|promocion|n|local|visitante).
 */
window.LIGA_PROMOCION = {
  temporada: 2026,
  informe: 'Programa de promoción A · B · C',
  nota: 'En caso de empate tiene ventaja deportiva el equipo de mayor categoría.',
  partidos: [] // Se vació hasta que la Liga confirme días, horarios y rivales
};

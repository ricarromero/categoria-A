// Sección Fotos: fotógrafos y álbumes por partido.
// PRUEBA: OM Fotografías cubrió Otro Equipo-Jäger (A), Central-Descarte y Necaxa-De Zurda (B). El resto de los partidos y los links de los álbumes todavía son de ejemplo.
window.LIGA_FOTOS = {
  ejemplo: true,
  fotografos: {
    F1: { nombre: 'FYS fotos', usuario: 'fys_ph', color: '#111111', logo: 'public/fotografos/fys.jpg', instagram: 'https://www.instagram.com/fys_ph/', whatsapp: '', mail: '' },
    F2: { nombre: 'OM Fotografías', usuario: 'octaviomercado.ph', color: '#111111', logo: 'public/fotografos/om.jpg', instagram: 'https://www.instagram.com/octaviomercado.ph/', whatsapp: '', mail: '' }
  },
  // Cada álbum apunta a un partido de los playoffs por categoría + código (SF1, SP2, CF3…)
  albumes: [
    { cat: 'A', codigo: 'SF1', fotografos: ['F2'], url: '#' },
    { cat: 'A', codigo: 'SF2', fotografos: ['F1'], url: '#' },
    { cat: 'A', codigo: 'SP1', fotografos: ['F1'], url: '#' },
    { cat: 'A', codigo: 'SP2', fotografos: ['F1'], url: '#' },
    { cat: 'A', codigo: 'CF1', fotografos: ['F1'], url: '#' },
    { cat: 'A', codigo: 'CF3', fotografos: ['F1'], url: '#' },
    { cat: 'B', codigo: 'SF1', fotografos: ['F2'], url: '#' },
    { cat: 'B', codigo: 'SF2', fotografos: ['F2'], url: '#' },
    { cat: 'B', codigo: 'SP1', fotografos: ['F1'], url: '#' },
    { cat: 'B', codigo: 'SP2', fotografos: ['F1'], url: '#' },
    { cat: 'C', codigo: 'SF1', fotografos: ['F1'], url: '#' },
    { cat: 'C', codigo: 'SF2', fotografos: ['F1'], url: '#' }
  ]
};

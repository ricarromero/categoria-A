// Sección Fotos: fotógrafos y álbumes por partido.
// PRUEBA: los fotógrafos y los links son de ejemplo (ejemplo: true muestra el aviso).
window.LIGA_FOTOS = {
  ejemplo: true,
  fotografos: {
    F1: { nombre: 'Fotógrafo 1', usuario: 'fotografo.uno', color: '#2F6CA8', instagram: 'https://instagram.com/', whatsapp: '', mail: '' },
    F2: { nombre: 'Fotógrafo 2', usuario: 'fotografo.dos', color: '#22814D', instagram: 'https://instagram.com/', whatsapp: '', mail: '' },
    F3: { nombre: 'Fotógrafo 3', usuario: 'fotografo.tres', color: '#D9770B', instagram: 'https://instagram.com/', whatsapp: '', mail: '' }
  },
  // Cada álbum apunta a un partido de los playoffs por categoría + código (SF1, SP2, CF3…)
  albumes: [
    { cat: 'A', codigo: 'SF1', fotografos: ['F1'], url: '#' },
    { cat: 'A', codigo: 'SF2', fotografos: ['F2'], url: '#' },
    { cat: 'A', codigo: 'SP1', fotografos: ['F1'], url: '#' },
    { cat: 'A', codigo: 'SP2', fotografos: ['F3'], url: '#' },
    { cat: 'A', codigo: 'CF1', fotografos: ['F2'], url: '#' },
    { cat: 'A', codigo: 'CF3', fotografos: ['F1', 'F3'], url: '#' },
    { cat: 'B', codigo: 'SF1', fotografos: ['F2'], url: '#' },
    { cat: 'B', codigo: 'SF2', fotografos: ['F1'], url: '#' },
    { cat: 'B', codigo: 'SP1', fotografos: ['F3'], url: '#' },
    { cat: 'B', codigo: 'SP2', fotografos: ['F2'], url: '#' },
    { cat: 'C', codigo: 'SF1', fotografos: ['F3'], url: '#' },
    { cat: 'C', codigo: 'SF2', fotografos: ['F1'], url: '#' }
  ]
};

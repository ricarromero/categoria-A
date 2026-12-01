// Sección Fotos: fotógrafos y álbumes por partido.
// Para sumar un álbum: { cat, codigo (SF1, SP2, CF3…), fotografos: ['id'], url }.
window.LIGA_FOTOS = {
  ejemplo: false,
  fotografos: {
    OM: { nombre: 'OM Fotografías', usuario: 'octaviomercado.ph', color: '#111111', logo: 'public/fotografos/om.jpg', instagram: 'https://www.instagram.com/octaviomercado.ph/', whatsapp: '', mail: '' }
  },
  albumes: [
    { cat: 'A', codigo: 'SF1', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/otro-equipo-vs-jager' },
    { cat: 'B', codigo: 'SF1', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/central-vs-descarte' },
    { cat: 'B', codigo: 'SF2', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/necaxa-vs-de-zurda' }
  ]
};

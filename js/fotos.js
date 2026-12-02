// Sección Fotos: fotógrafos y álbumes por partido.
// Para sumar un álbum: { cat, codigo (SF1, SP2, CF3…), fotografos: ['id'], url }.
window.LIGA_FOTOS = {
  ejemplo: false,
  fotografos: {
    OM: { nombre: 'OM Fotografías', usuario: 'octaviomercado.ph', color: '#111111', logo: 'public/fotografos/om.jpg', instagram: 'https://www.instagram.com/octaviomercado.ph/', whatsapp: '', mail: '' },
    FYS: { nombre: 'FYS fotos', usuario: 'fys_ph', color: '#111111', logo: 'public/fotografos/fys.jpg', instagram: 'https://www.instagram.com/fys_ph/', whatsapp: '5492646736313', mail: '' }
  },
  albumes: [
    { cat: 'A', codigo: 'SF1', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/otro-equipo-vs-jager' },
    { cat: 'B', codigo: 'SF1', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/central-vs-descarte' },
    { cat: 'B', codigo: 'SF2', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/necaxa-vs-de-zurda' },
    { cat: 'C', codigo: 'SF1', fotografos: ['FYS'], url: 'https://levelpic.com/albums/newcauce-vs-nacional-san-juan-2026' },
    { cat: 'C', codigo: 'SF2', fotografos: ['FYS'], url: 'https://levelpic.com/albums/vial-vs-flandria-san-juan-2026' }
  ]
};

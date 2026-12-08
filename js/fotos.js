// Sección Fotos: fotógrafos y álbumes por partido.
// Para sumar un álbum: { cat, codigo (SF1, SP2, CF3…), fotografos: ['id'], url }.
window.LIGA_FOTOS = {
  ejemplo: false,
  fotografos: {
    OM: { nombre: 'OM Fotografías', usuario: 'octaviomercado.ph', color: '#111111', logo: 'public/fotografos/om.jpg', instagram: 'https://www.instagram.com/octaviomercado.ph/', whatsapp: '', mail: '' },
    FYS: { nombre: 'FYS fotos', usuario: 'fys_ph', color: '#111111', logo: 'public/fotografos/fys.jpg', instagram: 'https://www.instagram.com/fys_ph/', whatsapp: '5492646736313', mail: '' },
    EMA: { nombre: 'Ema Balderramo', usuario: 'phemaa_', color: '#111111', logo: 'public/fotografos/ema.jpg', instagram: 'https://www.instagram.com/phemaa_/', whatsapp: '', mail: '' },
    VER: { nombre: 'Oscar Veron', usuario: 'veronn_ph', color: '#111111', logo: 'public/fotografos/veron.jpg', instagram: 'https://www.instagram.com/veronn_ph/', whatsapp: '5492646765909', mail: '' }
  },
  albumes: [
    { cat: 'A', codigo: 'SF1', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/otro-equipo-vs-jager' },
    { cat: 'B', codigo: 'SF1', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/central-vs-descarte' },
    { cat: 'B', codigo: 'SF2', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/necaxa-vs-de-zurda' },
    { cat: 'C', codigo: 'SF1', fotografos: ['FYS'], url: 'https://levelpic.com/albums/newcauce-vs-nacional-san-juan-2026' },
    { cat: 'C', codigo: 'SF2', fotografos: ['FYS'], url: 'https://levelpic.com/albums/vial-vs-flandria-san-juan-2026' },
    { cat: 'B', codigo: 'TP', fotografos: ['VER'], url: 'https://levelpic.com/albums/descarte-vs-de-zurda-san-juan-2026' },
    { cat: 'C', codigo: 'TP', fotografos: ['VER'], url: 'https://levelpic.com/albums/nacional-vs-flandria-san-juan-2026' },
    { cat: 'B', codigo: 'FP', fotografos: ['EMA'], url: 'https://picsel.app/event/rbj46mwb2rex8q80ez24eeu1' },
    { cat: 'C', codigo: 'FP', fotografos: ['EMA'], url: 'https://picsel.app/event/vms8asi5z96h2vuvnccjf13z' },
    { cat: 'B', codigo: 'F', fotografos: ['EMA'], url: 'https://picsel.app/event/rb24gyl3y7vutudmall6k6yc' },
    { cat: 'B', codigo: 'F', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/necaxa-vs-central' },
    { cat: 'A', codigo: 'F', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/otro-equipo-vs-constructores' },
    { cat: 'C', codigo: 'F', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/newcause-vs-vial-2' },
    { cat: 'C', codigo: 'FP', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/defensa-e-injusticia-vs-imputable' },
    { cat: 'C', codigo: 'TP', fotografos: ['OM'], url: 'https://octavio-mercado.photobase.app/nacional-vs-flandria' },
    { cat: 'C', codigo: 'TP', fotografos: ['FYS'], url: 'https://levelpic.com/albums/sus-fotos-san-juan-2026-2' },
    { cat: 'C', codigo: 'FP', fotografos: ['FYS'], url: 'https://levelpic.com/albums/sus-fotos-san-juan-2026' }
  ]
};

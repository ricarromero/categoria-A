/* Historia de cada equipo en la liga (datos que mandan los propios equipos).
   Clave: id del equipo (como en la URL #equipo=<id>).
   tipo: 'oro' (campeón), 'plata' (Copa de Plata), 'cc' (Copa Challenger), 'asc' (ascenso), '' (otro hito) */
window.LIGA_HISTORIAS = {
  constructores: {
    fundado: 2021,
    desde: 2022,
    categoriaInicial: 'B',
    hitos: [
      { anio: 2022, titulo: 'Campeón Copa de Plata', detalle: 'Categoría B', tipo: 'plata' },
      { anio: 2022, titulo: 'Campeón del cuadrangular', detalle: 'Ascenso a la Categoría A', tipo: 'oro' },
      { anio: 2024, titulo: 'Campeón Copa de Plata', detalle: 'Final contra Calise', tipo: 'plata' },
      { anio: 2026, titulo: 'Campeón Copa Challenger', detalle: 'Final contra Mavericks', tipo: 'cc' }
    ]
  },
  central: {
    fundado: 2025,
    desde: 2025,
    categoriaInicial: 'C',
    hitos: [
      { anio: 2025, titulo: 'Ascenso a la Categoría B', detalle: 'En su primer año en la liga', tipo: 'asc' },
      { anio: 2026, titulo: '1° de la Tabla Anual', detalle: 'Categoría B', tipo: 'oro' },
      { anio: 2026, titulo: 'Ascenso a la Categoría A', detalle: 'Como primero de la Tabla Anual', tipo: 'asc' }
    ]
  },
  de_zurda: {
    fundado: 2015,
    desde: 2015,
    categoriaInicial: 'D',
    hitos: [
      { anio: 2015, titulo: 'Campeón de la Categoría D', detalle: 'En su primer año · Ascenso a la C', tipo: 'oro' },
      { anio: 2016, titulo: 'Ascenso a la Categoría B', detalle: 'Por promoción', tipo: 'asc' },
      { anio: 2017, titulo: 'Ascenso a la Categoría A', detalle: 'Por promoción', tipo: 'asc' },
      { anio: 2023, titulo: 'Descenso a la Categoría B', detalle: 'Después de muchos años en la A', tipo: 'desc' },
      { anio: 2024, titulo: 'Pasan a la Categoría C', detalle: 'Con la creación de la nueva categoría', tipo: 'desc' },
      { anio: 2025, titulo: 'Vuelta a la Categoría B', detalle: 'Ascenso desde la C', tipo: 'asc' }
    ]
  },
  al_costado: {
    desde: 2024,
    categoriaInicial: 'B',
    hitos: [
      { anio: 2024, titulo: 'Debut en la liga', detalle: 'Categoría B', tipo: 'inicio' },
      { anio: 2024, titulo: 'Promoción ganada', detalle: 'Se mantiene en la B', tipo: 'perm' },
      { anio: 2025, titulo: 'Promoción ganada', detalle: 'Se mantiene en la B otra vez', tipo: 'perm' },
      { anio: 2026, titulo: 'Subcampeón del Apertura', detalle: 'Categoría B · Final contra Necaxa', tipo: '' }
    ]
  },
  malvinas: {
    fundado: 2023,
    categoriaInicial: 'B',
    hitos: [
      { anio: 2023, titulo: 'Fundación del club', detalle: '23 de marzo de 2023', tipo: 'inicio' },
      { anio: 2026, titulo: '3° puesto del Apertura', detalle: 'Categoría B', tipo: 'bronce' },
      { anio: 2026, titulo: 'Ascenso a la Categoría A', detalle: 'Juega en la A desde 2027', tipo: 'asc' }
    ]
  },
  nottingham: {
    fundado: 2024,
    desde: 2024,
    categoriaInicial: 'B',
    hitos: [
      { anio: 2024, titulo: 'Debut en la liga', detalle: 'Categoría B · Único invicto de la primera fase', tipo: 'inicio' },
      { anio: 2024, titulo: 'Se mantiene en la B', detalle: 'Primer año en la liga', tipo: 'perm' },
      { anio: 2025, titulo: 'Ascenso a la Categoría A', detalle: 'Finalista de la Copa de Oro de la B', tipo: 'asc' },
      { anio: 2026, titulo: 'Subcampeón Copa de Plata', detalle: 'Apertura · Final contra Minaster City', tipo: '' },
      { anio: 2026, titulo: 'Campeón Copa de Plata', detalle: 'Clausura · Categoría A', tipo: 'plata' }
    ]
  }
};

// El prototipo vive en /prototipo/: las rutas "public/..." de los datos se corrigen a "../public/..."
(function () {
  function fix(o, d) {
    if (!o || d > 8) return;
    for (const k in o) {
      const v = o[k];
      if (typeof v === 'string' && v.indexOf('public/') === 0) o[k] = '../' + v;
      else if (v && typeof v === 'object') fix(v, d + 1);
    }
  }
  ['LIGA_DATA', 'LIGA_DATA_B', 'LIGA_DATA_C', 'LIGA_DATA_F', 'LIGA_FOTOS'].forEach(n => fix(window[n], 0));
})();

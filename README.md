# Liga Universitaria Sanjuanina de Fútbol 2026

Sitio web con resultados, posiciones, fixture y estadísticas de las categorías A, B, C y Femenina.

> Proyecto independiente, no oficial.

**[Ver el sitio](https://ligauniversitaria.vercel.app/)**

## Qué se puede consultar

- Tablas de posiciones de los torneos Apertura y Clausura, y tabla anual
- Fixture, resultados y cruces de playoffs
- Fichas de equipos, con sus últimos partidos
- Goleadores y estadísticas de la competencia
- Sanciones y reglamento, con buscador
- Copa Challenger y promoción entre categorías

## Cómo funciona

Es un sitio en HTML, CSS y JavaScript, sin framework ni base de datos. Los resultados provisorios se cargan desde una página privada. Una función en Node.js los valida y los guarda en este repositorio, y Vercel vuelve a publicar el sitio.

## Seguridad

- **PIN y token fuera del código:** se guardan como variables de entorno en Vercel.
- **Límite de intentos:** cinco fallos por IP cada 15 minutos. El conteo vive en la memoria de la función, así que no es un bloqueo global.
- **Comparación del PIN en tiempo constante.**
- **Validación en el servidor** de categorías, torneos, goles y textos.
- **Cabeceras HTTP:** CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options` y `Permissions-Policy`.

## Estructura del proyecto

```text
├── index.html                   # Página principal
├── css/                         # Estilos
├── js/                          # Datos y lógica del sitio
├── api/guardar.js               # Función que valida y guarda resultados
├── cargar/                      # Página de carga de resultados
├── public/                      # Escudos e imágenes
├── tools/                       # Scripts de datos y validación
├── liga_data_consolidated.json  # Datos consolidados
└── vercel.json                  # Publicación y cabeceras de seguridad
```

---

## 🚀 Cómo Ejecutar el Proyecto Localmente

No se requiere base de datos pesada ni compilación previa. Se puede ejecutar con cualquier servidor web estático:

```bash
# Opción A (Python):
python -m http.server 8080

# Opción B (Node / npx):
npx serve .
```

Luego abrir en el navegador:
👉 **`http://localhost:8080`**

---

## 🔄 Procedimiento de Actualización Semanal

Cada semana, al recibir el nuevo informe oficial de la fecha del torneo, se debe seguir este flujo sin alterar el diseño visual ni los componentes de la interfaz:

### Paso 1: Analizar el Informe Oficial
- Leer el informe completo (PDF o boletín emitido por la DGDR).
- Identificar la fecha disputada (ej. Clausura Fecha 4).
- Extraer resultados confirmados de todos los partidos.
- Registrar goleadores informados.
- Registrar nuevas tarjetas, sanciones o resoluciones del Tribunal de Penas.
- Distinguir partidos jugados de partidos suspendidos o reprogramados.

### Paso 2: Actualizar la Base de Datos (`js/data.js`)
1. Abrir [`js/data.js`](js/data.js).
2. En `DATA.liga.ultimaFechaDisputada` y `DATA.clausura.ultimaFechaDisputada`, actualizar al número de fecha reciente.
3. En `DATA.clausura.fechas`, ubicar la fecha correspondiente y asignar los goles a los partidos finalizados:
   ```javascript
   {
     "zona": "Zona A",
     "local": "Antorcha",
     "visitante": "Aston",
     "golesL": 2,
     "golesV": 1,
     "estado": "finalizado",
     "nota": ""
   }
   ```
4. Actualizar las tablas de posiciones (`DATA.clausura.tablas.zonaA` y `zonaB`) según la planilla oficial (PJ, G, E, P, GF, GC, DG, Pts).
5. En `DATA.clausura.goleadores`, sumar los nuevos goles de los jugadores o agregar nuevas entradas.
6. En `DATA.sanciones`, registrar las nuevas resoluciones del Tribunal si las hubiera.
7. Sincronizar los cambios con [`liga_data_consolidated.json`](liga_data_consolidated.json) si se utiliza para herramientas automatizadas.

### Paso 3: Validar Localmente
- Abrir la web en `http://localhost:8080`.
- Comprobar que la nueva fecha se muestre como disputada en el selector de fixture.
- Verificar que las tablas de posiciones y la tabla anual sumen correctamente.
- Comprobar que en la ficha del equipo aparezcan los últimos 5 partidos actualizados.
- Revisar la consola del navegador (`F12`) para comprobar que no existan errores de ejecución.

### Paso 4: Confirmar Cambios en Git y Publicar en Vercel
Una vez verificado el funcionamiento, ejecutar en la terminal:

```bash
git add js/data.js liga_data_consolidated.json index.html
git commit -m "Actualizar Clausura 2026 - Fecha X"
git push origin main
```

**Vercel detecta automáticamente el push a la rama `main` y realiza el despliegue a producción en segundos sin tiempos de inactividad.**

---

## ☁️ Conexión con GitHub y Vercel

- **Repositorio**: [https://github.com/ricarromero/categoria-A](https://github.com/ricarromero/categoria-A)
- **Rama Principal**: `main`
- **Configuración de Vercel**:
  - **Framework Preset**: `Other` (HTML/CSS/JS estático puro).
  - **Root Directory**: `./`
  - **Build Command**: Vacío (sin build step necesario).
  - **Output Directory**: `./` (sirve directamente los archivos estáticos).

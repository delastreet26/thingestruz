# Backend de Thingestruz!

Un único Cloudflare Worker + base de datos D1 (gratis dentro del plan gratuito). Hace cuatro cosas: **ranking mundial**, **estadísticas anónimas**, **errores del juego** y **comentarios de jugadores**. El juego funciona igual sin él (todo queda en el móvil); mientras `NET.API_URL` esté vacío no se envía nada.

## Lo que hace falta de ti (yo no puedo crear cuentas)
1. Cuenta gratuita en <https://dash.cloudflare.com> (Workers & Pages).
2. En un ordenador con Node: `npm i -g wrangler` y `wrangler login`.
3. Desde esta carpeta (`backend/`):
   ```
   wrangler d1 create thingestruz          # copia el database_id que imprime dentro de wrangler.toml
   wrangler d1 execute thingestruz --remote --file=schema.sql
   wrangler secret put ADMIN_TOKEN         # inventa una clave larga; es la del panel
   wrangler deploy                         # imprime la dirección https://thingestruz-api.<tu-usuario>.workers.dev
   ```
4. Pasarme esa dirección. Yo la pongo en `NET.API_URL` (index.html) y en la página de privacidad, y activo el envío.
5. Panel: abre `backend/admin.html` (en tu navegador), pega la dirección y la clave.
6. Opcional: una tarea programada (Cron Trigger) diaria en el panel de Cloudflare ejecuta la limpieza de datos antiguos (`scheduled`).

## Qué se guarda (y qué no)
- **Ranking:** apodo y bandera *opcionales*, planta, estrellas, tiempo total, personaje y un id aleatorio del móvil.
- **Eventos:** nombre de planta, tipo (empezada, superada, abandonada, pista…), pasos, segundos, versión, idioma y un id de sesión que solo vive en memoria (no se guarda en el móvil, no reaparece al volver).
- **Errores:** mensaje de JavaScript, archivo y línea, y el navegador. **Comentarios:** lo que escriba el jugador.
- **No se guarda:** IP, correo, nombre real, ubicación, cookies ni identificadores publicitarios.
- Los eventos se borran a los 120 días y los errores a los 60 (con el Cron).

## Seguridad
- CORS solo para la dirección del juego (`ALLOWED_ORIGIN`). Límite de tamaño y de ritmo por IP (en memoria, sin guardarla).
- El ranking valida lo que envía el móvil: estrellas plausibles, apodo limpio, y la marca nunca baja.
- **Límite conocido:** cualquiera puede inventarse una marca plausible (no hay cuentas ni servidor que juegue las partidas). Vale para un juego casual; si el ranking importa, habría que verificar soluciones en el servidor.
- `/admin/summary` exige `Authorization: Bearer <ADMIN_TOKEN>`.

## Pruebas
`node test_worker.js` (Node 22): prueba todas las rutas contra una SQLite en memoria que imita a D1.

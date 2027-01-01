-- Base de datos (Cloudflare D1) de Thingestruz!  Se crea una vez:  wrangler d1 execute thingestruz --file=schema.sql --remote
-- No se guarda nada que identifique a nadie: ni IP, ni correo, ni nombre real. El apodo del ranking es opcional y lo elige el jugador.
CREATE TABLE IF NOT EXISTS ranking (
  pid   TEXT PRIMARY KEY,            -- identificador aleatorio del móvil (solo sirve para actualizar la propia marca)
  nick  TEXT NOT NULL DEFAULT '',
  cc    TEXT NOT NULL DEFAULT '',    -- bandera (código de país elegido por el jugador)
  floor INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  pts   INTEGER NOT NULL DEFAULT 0,
  tt    INTEGER NOT NULL DEFAULT 0,  -- segundos totales pensando (para el desempate)
  nt    INTEGER NOT NULL DEFAULT 0,
  skin  TEXT NOT NULL DEFAULT '{}',
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ranking_pts ON ranking(pts DESC, tt ASC);

-- Un evento anónimo por fila (partida empezada, superada, abandonada, pista usada…). sid = id de sesión que vive solo en memoria.
CREATE TABLE IF NOT EXISTS events (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  ts    INTEGER NOT NULL,
  day   TEXT NOT NULL,               -- AAAA-MM-DD (UTC)
  ev    TEXT NOT NULL,
  lvl   TEXT NOT NULL DEFAULT '',    -- nombre de planta o variante
  n     INTEGER NOT NULL DEFAULT 0,  -- valor numérico (pasos, segundos, estrellas…)
  n2    INTEGER NOT NULL DEFAULT 0,
  ver   TEXT NOT NULL DEFAULT '',    -- versión del juego
  lang  TEXT NOT NULL DEFAULT '',
  sid   TEXT NOT NULL DEFAULT '',
  aid   TEXT NOT NULL DEFAULT ''     -- código aleatorio y anónimo del móvil; SOLO si el jugador aceptó las estadísticas
);
-- Si la tabla ya existía:  ALTER TABLE events ADD COLUMN aid TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS events_aid ON events(aid, day);
CREATE INDEX IF NOT EXISTS events_day ON events(day, ev);
CREATE INDEX IF NOT EXISTS events_lvl ON events(lvl, ev);

CREATE TABLE IF NOT EXISTS errors (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, ver TEXT NOT NULL DEFAULT '', msg TEXT NOT NULL, src TEXT NOT NULL DEFAULT '', ua TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, ver TEXT NOT NULL DEFAULT '', lvl TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL DEFAULT 'idea', msg TEXT NOT NULL
);

# El Papelito

Juego de mímica por parejas para jugar en persona con **un solo móvil** que se van pasando los jugadores. Sin backend: todo se guarda en el `localStorage` del navegador.

## Stack

- Vite + React + TypeScript + Tailwind CSS
- Zustand (con `persist` en `localStorage`)
- Vitest para la lógica pura
- PWA instalable con `vite-plugin-pwa`: la primera carga guarda la app y después funciona sin conexión

## Probarlo en local

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (normalmente `http://localhost:5173`) en el móvil o en la vista móvil del navegador.

Otros comandos:

```bash
npm test        # tests unitarios de la lógica (Vitest)
npm run build   # comprobación de tipos + build de producción
npm run preview # sirve el build en local
```

> El hash del PIN usa `crypto.subtle`, que el navegador solo activa en `localhost` o HTTPS. En Vercel funciona sin más.

## Jugar en el móvil (PWA)

El service worker solo se genera en el build, así que para probar la instalación usa `npm run preview`, no `npm run dev`.

1. Publica la app en Vercel (o abre el `preview` desde el móvil en la misma red).
2. Abre la URL en el navegador del móvil y espera a que cargue del todo.
3. Añádela a la pantalla de inicio: en Android, menú → "Instalar aplicación"; en iPhone, Compartir → "Añadir a pantalla de inicio".
4. Ábrela desde el icono. A partir de ahí arranca sin red, con las fuentes y los archivos ya guardados.

Si cambias el código, sube la versión: el service worker nuevo se instala y la app se actualiza al volver a abrirla.

## Desplegar en Vercel

Opción A (recomendada), desde la terminal:

```bash
npm i -g vercel
vercel        # primer despliegue (preview)
vercel --prod # despliegue en producción
```

Opción B, desde la web de Vercel: importa el repositorio y deja los valores por defecto:

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`

`vercel.json` ya incluye la redirección SPA a `index.html`.

## Cómo se juega

1. **Inicio**: "Nueva partida" o "Continuar partida".
2. **Jugadores**: añade nombres (mínimo 4, número par).
3. **Ruleta**: sortea las parejas con animación.
4. **Orden**: la app fija los turnos y muestra cómo sentarse frente a frente.
5. **Palabras**: cada jugador crea un PIN de 4 dígitos y escribe sus 5 palabras. Se validan al guardar.
6. **Desbloqueo**: cada uno ve solo sus palabras unos segundos.
7. **Juego**: turnos de 60 s. Desliza la tarjeta a la izquierda si aciertan. Al agotar el tiempo, la palabra vuelve al bote.
8. **Marcador**: al cerrar cada ciclo de turnos.
9. **Final**: pareja ganadora, clasificación y opción de revancha.

## Estructura

```
src/
  game/        lógica pura y testeable (sorteo, turnos, bote, puntos, validación, PIN)
  store/       estado global con Zustand + persistencia
  screens/     una pantalla por paso del flujo
  components/  piezas reutilizables (ruleta, esquema de mesa, confeti, iconos, UI)
  hooks/       Wake Lock
  lib/         pitido (Web Audio) y vibración
```

Si se recarga la app a mitad de un turno, se vuelve a la pantalla de pase del jugador actual y el cronómetro empieza de cero.

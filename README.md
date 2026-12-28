# El Papelito

Juego de mímica por parejas para jugar en persona con **un solo móvil** que se van pasando los jugadores. Sin base de datos: todo se guarda en el `localStorage` del navegador. La única función de servidor revisa las palabras con IA.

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

Necesita una clave de [OpenRouter](https://openrouter.ai/keys) en el archivo `.env` (no se sube al repositorio):

```
API_KEY_IA=sk-or-v1-...
```

`npm run dev` sirve también la ruta `/api/validate-words` para poder probar la revisión de palabras.

Abre la URL que muestra Vite (normalmente `http://localhost:5173`) en el móvil o en la vista móvil del navegador.

Otros comandos:

```bash
npm test        # tests unitarios de la lógica (Vitest)
npm run build   # comprobación de tipos + build de producción
npm run preview # sirve el build en local
```

> La revisión de palabras llama a OpenRouter desde el servidor (`api/validate-words.ts`). La clave nunca llega al navegador. El modelo por defecto es `deepseek/deepseek-v4.1-flash` y se puede cambiar con la variable `AI_MODEL`.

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

`vercel.json` ya incluye la redirección SPA a `index.html` sin tocar las rutas `/api`.

Antes del despliegue, añade la clave en **Settings → Environment Variables** del proyecto de Vercel:

- Nombre: `API_KEY_IA`
- Valor: tu clave de OpenRouter

Sin esa variable la app funciona, pero avisa de que no pudo revisar las palabras y deja guardarlas sin revisar.

## Cómo se juega

1. **Inicio**: "Nueva partida" o "Continuar partida".
2. **Jugadores**: añade nombres (mínimo 4, número par).
3. **Ruleta**: sortea las parejas con animación.
4. **Orden**: la app fija los turnos y muestra cómo sentarse frente a frente.
5. **Palabras**: cada jugador escribe sus 5 palabras, sin PIN. Al guardar se revisan: primero la forma (una palabra, solo letras) y después con IA (que sean palabras reales y no demasiado simples). La palabra que no pasa se marca en rojo con el motivo y hay que cambiarla. En la ronda de mímica la revisión es más estricta: rechaza lo que no se pueda hacer con gestos (sonidos, onomatopeyas, conceptos abstractos).
6. **Desbloqueo**: cada uno ve sus palabras unos segundos, sin PIN.
7. **Juego**: turnos de 60 s. Desliza la tarjeta a la izquierda si aciertan. Al agotar el tiempo, la palabra vuelve al bote.
8. **Marcador**: al cerrar cada ciclo de turnos.
9. **Ronda 2 (mímica)**: al acabarse el bote sale un aviso con las reglas. Solo gestos: no se puede hablar ni hacer ningún sonido, o la pareja pierde el punto. Cada jugador escribe 5 palabras nuevas y en esta ronda no se puede pasar palabra.
10. **Ronda 3 (una palabra)**: al acabar la mímica se vota con qué palabras se juega: las de la ronda 1 o las de la ronda 2. Ganan las más votadas. En el turno solo se puede decir una palabra como pista, sin decir la del papelito y sin compartir más del 40% de sus letras. Pasar palabra y perder turno funcionan como en la ronda 1.
11. **Final**: pareja ganadora con la suma de las tres rondas, clasificación y opción de revancha.

## Estructura

```
src/
  game/        lógica pura y testeable (sorteo, turnos, bote, puntos, validación)
  store/       estado global con Zustand + persistencia
  screens/     una pantalla por paso del flujo
  components/  piezas reutilizables (ruleta, esquema de mesa, confeti, iconos, UI)
  hooks/       Wake Lock
  lib/         pitido (Web Audio), vibración y llamada a la revisión con IA
api/           función de servidor que revisa las palabras (Vercel)
```

Si se recarga la app a mitad de un turno, se vuelve a la pantalla de pase del jugador actual y el cronómetro empieza de cero.

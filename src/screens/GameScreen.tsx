import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Button } from '../components/ui';
import { TURN_SECONDS, rankPairs } from '../game/logic';
import { useWakeLock } from '../hooks/useWakeLock';
import { beep, vibrate } from '../lib/sound';
import {
  pairColor,
  pairOfPlayer,
  partnerOf,
  playerById,
  useGame,
} from '../store/gameStore';

export function GameScreen() {
  const phase = useGame((s) => s.phase);
  useWakeLock(phase === 'playing' || phase === 'handoff');

  return (
    <div className="fixed inset-0 z-30 flex flex-col overflow-hidden bg-[#0b1020] text-white">
      {phase === 'playing' && <PlayArea />}
      {phase === 'handoff' && <Handoff />}
      {phase === 'timeup' && <TimeUp />}
      {phase === 'pass' && <PassScreen />}
      {phase === 'scoreboard' && <Scoreboard />}
    </div>
  );
}

function useCurrentTurn() {
  const players = useGame((s) => s.players);
  const pairs = useGame((s) => s.pairs);
  const turnOrder = useGame((s) => s.turnOrder);
  const turnIndex = useGame((s) => s.turnIndex);
  const currentId = turnOrder[turnIndex];
  const pair = pairOfPlayer(pairs, currentId);
  const partnerId = currentId ? partnerOf(pair, currentId) : undefined;
  return {
    player: playerById(players, currentId),
    partner: playerById(players, partnerId),
    pair,
    color: pair ? pairColor(pair.id) : '#7c3aed',
  };
}

function TurnHeader() {
  const { player, partner, pair, color } = useCurrentTurn();
  return (
    <header className="px-5 pt-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-white/50">
        Le toca a
      </p>
      <h1 className="mt-1 truncate font-display text-3xl font-extrabold">
        {player?.name ?? '—'}
      </h1>
      <p className="mt-1 text-base text-white/70">
        Pareja{' '}
        <span className="font-bold" style={{ color }}>
          {pair?.id}
        </span>{' '}
        · adivina{' '}
        <span className="font-bold text-white">{partner?.name ?? '—'}</span>
      </p>
    </header>
  );
}

function Handoff() {
  const { pot, startTurn, resumed } = useGame();
  return (
    <div className="flex flex-1 flex-col">
      <TurnHeader />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="text-6xl">🤫</div>
        <p className="text-lg text-white/70">
          {resumed
            ? 'La partida se reanuda aquí. Que nadie mire la pantalla.'
            : 'Pasa el móvil a quien describe. Los demás, mirad para otro lado.'}
        </p>
        <p className="text-sm text-white/40">Quedan {pot.length} palabras en el bote.</p>
      </div>
      <div className="px-5 pb-8">
        <Button size="xl" className="w-full" onClick={startTurn}>
          Estoy listo
        </Button>
      </div>
    </div>
  );
}

function PlayArea() {
  const currentWord = useGame((s) => s.currentWord);
  const correct = useGame((s) => s.correct);
  const timeUp = useGame((s) => s.timeUp);
  const pot = useGame((s) => s.pot);

  const endsAt = useRef<number>(Date.now() + TURN_SECONDS * 1000);
  const lastBeep = useRef<number>(TURN_SECONDS + 1);
  const [remaining, setRemaining] = useState(TURN_SECONDS * 1000);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const locked = useRef(false);

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      if (locked.current) return;
      const left = Math.max(0, endsAt.current - Date.now());
      setRemaining(left);
      const seconds = Math.ceil(left / 1000);
      if (seconds <= 10 && seconds > 0 && seconds !== lastBeep.current) {
        lastBeep.current = seconds;
        beep(seconds <= 3 ? 1200 : 760, 0.07);
        vibrate(seconds <= 3 ? [40, 40, 40] : 25);
      }
      if (left <= 0) {
        locked.current = true;
        beep(300, 0.5);
        vibrate([200, 80, 200]);
        timeUp();
        return;
      }
      timer = window.setTimeout(tick, 100);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [timeUp]);

  const seconds = Math.ceil(remaining / 1000);
  const danger = remaining <= 10_000;
  const progress = Math.max(0, remaining / (TURN_SECONDS * 1000));

  const accept = () => {
    if (locked.current) return;
    setDx(0);
    beep(1040, 0.08);
    vibrate(20);
    correct();
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (locked.current) return;
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null || locked.current) return;
    setDx(Math.min(0, e.clientX - startX.current));
  };

  const onPointerUp = () => {
    if (startX.current === null) return;
    startX.current = null;
    setDragging(false);
    if (dx < -90) accept();
    else setDx(0);
  };

  return (
    <div className="no-select flex flex-1 flex-col">
      <TurnHeader />

      <div className="px-5 pt-4">
        <div className="mb-1 flex items-baseline justify-between">
          <span
            className={`font-display text-3xl font-extrabold tabular-nums ${
              danger ? 'text-rose-400' : 'text-white'
            }`}
          >
            {seconds}s
          </span>
          <span className="text-sm text-white/40">{pot.length} en el bote</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-[background-color] ${
              danger ? 'bg-rose-500' : 'bg-gradient-to-r from-violet-500 to-emerald-400'
            }`}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-5">
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="flex h-72 w-full max-w-sm touch-none flex-col items-center justify-center rounded-[2rem] bg-white px-6 text-center shadow-2xl"
          style={{
            transform: `translateX(${dx}px) rotate(${dx / 24}deg)`,
            transition: dragging ? 'none' : 'transform 220ms ease-out',
            opacity: 1 - Math.min(Math.abs(dx) / 600, 0.4),
          }}
        >
          <span className="mb-2 text-xs font-bold uppercase tracking-widest text-black/30">
            Adivina la palabra
          </span>
          <span
            key={currentWord}
            className="animate-pop break-words font-display text-5xl font-extrabold lowercase text-[#1a1330]"
          >
            {currentWord ?? ''}
          </span>
          <span className="mt-6 text-sm font-semibold text-emerald-600">
            ← desliza si aciertan
          </span>
        </div>
      </div>

      <div className="px-5 pb-8">
        <Button
          size="xl"
          className="w-full !bg-emerald-500 !from-emerald-500 !to-emerald-400"
          onClick={accept}
        >
          Acertada
        </Button>
      </div>
    </div>
  );
}

function TimeUp() {
  const goPass = useGame((s) => s.goPass);
  useEffect(() => {
    const id = window.setTimeout(goPass, 1800);
    return () => window.clearTimeout(id);
  }, [goPass]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-rose-600/95 px-6 text-center">
      <div className="text-7xl">⏰</div>
      <h2 className="font-display text-5xl font-extrabold">¡Tiempo!</h2>
      <p className="text-lg text-white/85">La palabra vuelve al bote.</p>
      <Button size="lg" variant="ghost" className="mt-4 !border-white/40 !bg-white/10 !text-white" onClick={goPass}>
        Continuar
      </Button>
    </div>
  );
}

function PassScreen() {
  const turnOrder = useGame((s) => s.turnOrder);
  const turnIndex = useGame((s) => s.turnIndex);
  const players = useGame((s) => s.players);
  const pot = useGame((s) => s.pot);
  const continueAfterPass = useGame((s) => s.continueAfterPass);

  const nextId = turnOrder[(turnIndex + 1) % Math.max(turnOrder.length, 1)];
  const nextPlayer = playerById(players, nextId);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 text-6xl">📲</div>
      <p className="text-sm font-semibold uppercase tracking-widest text-white/50">
        Pasa el móvil a
      </p>
      <h2 className="mt-2 font-display text-4xl font-extrabold">{nextPlayer?.name ?? '—'}</h2>
      {pot.length === 0 && (
        <p className="mt-4 rounded-2xl bg-amber-400/20 px-4 py-2 text-sm font-semibold text-amber-200">
          No quedan palabras en el bote.
        </p>
      )}
      <div className="mt-10 w-full max-w-sm">
        <Button size="xl" className="w-full" onClick={continueAfterPass}>
          Continuar
        </Button>
      </div>
    </div>
  );
}

function Scoreboard() {
  const players = useGame((s) => s.players);
  const pairs = useGame((s) => s.pairs);
  const scores = useGame((s) => s.scores);
  const pot = useGame((s) => s.pot);
  const afterScoreboard = useGame((s) => s.afterScoreboard);

  const ranked = rankPairs(pairs, scores);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-8 pt-6">
      <h2 className="text-center font-display text-3xl font-extrabold">Marcador</h2>
      <p className="mt-1 text-center text-sm text-white/50">
        Quedan {pot.length} palabras en el bote
      </p>

      <ol className="mt-5 space-y-3">
        {ranked.map((entry, index) => {
          const color = pairColor(entry.pairId);
          return (
            <li key={entry.pairId} className="rounded-2xl bg-white/5 p-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full font-bold text-white"
                  style={{ backgroundColor: color }}
                >
                  {index + 1}
                </span>
                <span className="flex-1 font-display text-xl font-bold">
                  Pareja {entry.pairId}
                </span>
                <span className="font-display text-3xl font-extrabold tabular-nums">
                  {entry.points}
                </span>
              </div>
              <ul className="mt-2 space-y-1 pl-12 text-sm text-white/60">
                {entry.players.map((p) => (
                  <li key={p.playerId} className="flex justify-between gap-3">
                    <span className="truncate">{playerById(players, p.playerId)?.name}</span>
                    <span className="tabular-nums">{p.points} pts</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className="mt-auto pt-6">
        <Button size="xl" className="w-full" onClick={afterScoreboard}>
          {pot.length === 0 ? 'Ver resultados' : 'Seguir'}
        </Button>
      </div>
    </div>
  );
}

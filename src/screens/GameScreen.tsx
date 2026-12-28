import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Check, Clock, Quiet, Swap } from '../components/icons';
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

const GAME_BG = '#14110f';

export function GameScreen() {
  const phase = useGame((s) => s.phase);
  useWakeLock(phase === 'playing' || phase === 'handoff');

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col overflow-hidden text-[#f6efe6]"
      style={{ backgroundColor: GAME_BG }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(120% 60% at 50% -10%, rgba(226,113,95,0.22), transparent 70%), radial-gradient(90% 50% at 50% 110%, rgba(255,255,255,0.06), transparent 70%)',
        }}
      />
      <div className="relative z-10 flex flex-1 flex-col">
        {phase === 'playing' && <PlayArea />}
        {phase === 'handoff' && <Handoff />}
        {phase === 'timeup' && <TimeUp />}
        {phase === 'pass' && <PassScreen />}
        {phase === 'scoreboard' && <Scoreboard />}
      </div>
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
    color: pair ? pairColor(pair.id) : '#e2715f',
  };
}

function TurnHeader() {
  const { player, partner, pair, color } = useCurrentTurn();
  const round = useGame((s) => s.round);
  return (
    <header className="px-5 pt-6 text-center">
      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-white/45">
        {round === 2 ? 'Ronda 2 · mímica' : round === 3 ? 'Ronda 3 · una palabra' : 'Le toca a'}
      </p>
      <h1 className="mt-1 truncate font-display text-[1.9rem] font-extrabold leading-tight">
        {player?.name ?? '—'}
      </h1>
      <div className="mt-2 flex items-center justify-center gap-2 text-sm text-white/60">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wide text-white"
          style={{ backgroundColor: color }}
        >
          Pareja {pair?.id}
        </span>
        <span className="truncate">Adivina {partner?.name ?? '—'}</span>
      </div>
      {round === 2 && (
        <p className="mt-2 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-[#e2a15f]">
          Sin hablar y sin sonidos
        </p>
      )}
      {round === 3 && (
        <p className="mt-2 text-[0.625rem] font-bold uppercase tracking-[0.16em] text-[#e2a15f]">
          Una sola palabra por pista
        </p>
      )}
    </header>
  );
}

function Handoff() {
  const { pot, startTurn, resumed } = useGame();
  return (
    <div className="flex flex-1 flex-col">
      <TurnHeader />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/8 text-white/80 ring-1 ring-white/10">
          <Quiet size={36} />
        </span>
        <p className="max-w-[36ch] text-base leading-relaxed text-white/65">
          {resumed
            ? 'La partida se reanuda aquí. Que nadie mire la pantalla.'
            : 'Pasa el móvil a quien describe. Los demás, mirad para otro lado.'}
        </p>
        <span className="chip border-white/15 bg-white/10 text-white/75">
          Quedan {pot.length} palabras en el bote
        </span>
      </div>
      <div className="px-5 pb-8">
        <Button size="xl" className="w-full" onClick={startTurn}>
          Estoy listo
        </Button>
      </div>
    </div>
  );
}

const SWIPE_LIMIT = 90;

function PlayArea() {
  const currentWord = useGame((s) => s.currentWord);
  const correct = useGame((s) => s.correct);
  const timeUp = useGame((s) => s.timeUp);
  const skipWord = useGame((s) => s.skipWord);
  const forfeitTurn = useGame((s) => s.forfeitTurn);
  const pot = useGame((s) => s.pot);
  const round = useGame((s) => s.round);
  // En la ronda de mímica no se puede pasar palabra.
  const canPass = round !== 2;
  const [confirmForfeit, setConfirmForfeit] = useState(false);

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

  useEffect(() => {
    if (!confirmForfeit) return;
    const id = window.setTimeout(() => setConfirmForfeit(false), 3500);
    return () => window.clearTimeout(id);
  }, [confirmForfeit]);

  const accept = () => {
    if (locked.current) return;
    setDx(0);
    beep(1040, 0.08);
    vibrate(20);
    correct();
  };

  const discard = () => {
    if (locked.current) return;
    setDx(0);
    beep(520, 0.06);
    vibrate(15);
    skipWord();
  };

  const loseTurn = () => {
    if (locked.current) return;
    locked.current = true;
    setDx(0);
    beep(300, 0.35);
    vibrate([140, 70, 140]);
    forfeitTurn();
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (locked.current) return;
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null || locked.current) return;
    const delta = e.clientX - startX.current;
    setDx(Math.max(-160, Math.min(160, delta)));
  };

  const onPointerUp = () => {
    if (startX.current === null) return;
    startX.current = null;
    setDragging(false);
    if (dx <= -SWIPE_LIMIT) accept();
    else if (canPass && dx >= SWIPE_LIMIT) discard();
    else setDx(0);
  };

  return (
    <div className="no-select flex flex-1 flex-col">
      <TurnHeader />

      <div className="px-5 pt-5">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span
            className={`font-display text-3xl font-extrabold tabular-nums transition-colors ${
              danger ? 'text-[#ff8b7a]' : 'text-white'
            }`}
          >
            {seconds}s
          </span>
          <span className="text-xs font-semibold uppercase tracking-widest text-white/40">
            {pot.length} en el bote
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/12">
          <div
            className={`h-full rounded-full transition-[width,background-color] duration-200 ease-linear ${
              danger ? 'bg-[#f0553f]' : 'bg-[#e2a15f]'
            }`}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-5">
        <span
          aria-hidden
          className="pointer-events-none absolute left-5 top-10 z-10 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
          style={{ opacity: Math.max(0, Math.min(1, -dx / SWIPE_LIMIT)) }}
        >
          Punto
        </span>
        {canPass && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-5 top-10 z-10 rounded-lg bg-[#a86b1e] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
            style={{ opacity: Math.max(0, Math.min(1, dx / SWIPE_LIMIT)) }}
          >
            Paso
          </span>
        )}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative flex h-72 w-full max-w-sm touch-none select-none flex-col items-center justify-center rounded-[1.75rem] px-6 text-center"
          style={{
            background: 'linear-gradient(160deg, #fffdf8 0%, #f4ebdc 100%)',
            color: '#1b1714',
            boxShadow: '0 30px 60px -30px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.08)',
            transform: `translateX(${dx}px) rotate(${dx / 24}deg)`,
            transition: dragging ? 'none' : 'transform 320ms cubic-bezier(0.16,1,0.3,1)',
            opacity: 1 - Math.min(Math.abs(dx) / 600, 0.4),
          }}
        >
          <span className="mb-3 text-[0.625rem] font-bold uppercase tracking-[0.2em] text-[#1b1714]/35">
            Adivina la palabra
          </span>
          <span
            key={currentWord}
            className="animate-pop break-words font-display text-[3rem] font-extrabold lowercase leading-none"
          >
            {currentWord ?? ''}
          </span>
          <span className="mt-7 flex items-center gap-4 text-[0.6875rem] font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span>←</span> aciertan
            </span>
            {canPass && (
              <span className="flex items-center gap-1.5 text-[#a86b1e]">
                pasan <span>→</span>
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 px-5 pb-8">
        <Button
          size="xl"
          className="w-full !bg-emerald-600 !text-white [box-shadow:0_10px_30px_-12px_rgba(5,150,105,0.9)]"
          onClick={accept}
        >
          <Check size={26} />
          Acertada
        </Button>
        <div className={`grid gap-2.5 ${canPass ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {canPass && (
            <button
              onClick={discard}
              className="h-11 rounded-xl border border-white/15 bg-white/8 text-sm font-bold text-white/75 transition active:scale-[0.97]"
            >
              Pasar palabra
            </button>
          )}
          <button
            onClick={() => (confirmForfeit ? loseTurn() : setConfirmForfeit(true))}
            className={`h-11 rounded-xl border text-sm font-bold transition active:scale-[0.97] ${
              confirmForfeit
                ? 'border-[#b3261e] bg-[#b3261e] text-white'
                : 'border-white/15 bg-white/8 text-white/75'
            }`}
          >
            {confirmForfeit ? '¿Seguro? Se acaba' : 'Perder turno'}
          </button>
        </div>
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
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-[#b3261e] px-6 text-center">
      <span className="animate-pop flex h-20 w-20 items-center justify-center rounded-full bg-white/15">
        <Clock size={40} />
      </span>
      <h2 className="font-display text-5xl font-extrabold">¡Tiempo!</h2>
      <p className="text-base text-white/85">La palabra vuelve al bote.</p>
      <Button
        size="lg"
        variant="ghost"
        className="mt-3 !border-white/30 !bg-white/10 !text-white"
        onClick={goPass}
      >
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
      <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-white/8 text-white/80 ring-1 ring-white/10">
        <Swap size={36} />
      </span>
      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-white/45">
        Pasa el móvil a
      </p>
      <h2 className="mt-2 font-display text-4xl font-extrabold">{nextPlayer?.name ?? '—'}</h2>
      {pot.length === 0 && (
        <p className="mt-4 rounded-2xl bg-amber-400/15 px-4 py-2 text-sm font-semibold text-amber-200">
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
  const round = useGame((s) => s.round);
  const afterScoreboard = useGame((s) => s.afterScoreboard);

  const ranked = rankPairs(pairs, scores);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-8 pt-6">
      <h2 className="text-center font-display text-3xl font-extrabold">Marcador</h2>
      <p className="mt-1 text-center text-sm text-white/45">
        {round === 1 ? 'Ronda 1' : round === 2 ? 'Ronda 2 · mímica' : 'Ronda 3 · una palabra'} ·
        quedan {pot.length} palabras en el bote
      </p>

      <ol className="stagger mt-5 space-y-2.5">
        {ranked.map((entry, index) => {
          const color = pairColor(entry.pairId);
          return (
            <li key={entry.pairId} className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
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
              <ul className="mt-2 space-y-1 pl-12 text-sm text-white/55">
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
          {pot.length > 0
            ? 'Seguir'
            : round === 1
              ? 'Ronda de mímica'
              : round === 2
                ? 'Votar palabras'
                : 'Ver resultados'}
        </Button>
      </div>
    </div>
  );
}

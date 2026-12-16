'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Crossword, { CrosswordImperative } from '@jaredreisinger/react-crossword';
import type { CrosswordPuzzle } from '../lib/loadPuzzlesFromExcel';

interface ActiveClueState {
  direction: 'across' | 'down';
  number: string;
  clue: string;
}

function normalizeFill(fill: string | null): string {
  return (fill ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

function isNeutralFill(fillNorm: string): boolean {
  return (
    !fillNorm ||
    fillNorm === 'none' ||
    fillNorm === 'transparent' ||
    fillNorm === '#fff' ||
    fillNorm === '#ffffff' ||
    fillNorm === 'white' ||
    fillNorm === 'rgb(255,255,255)' ||
    fillNorm === '#000' ||
    fillNorm === '#000000' ||
    fillNorm === 'black' ||
    fillNorm === 'rgb(0,0,0)'
  );
}

function isFocusHighlightFill(fillNorm: string): boolean {
  return (
    fillNorm === '#ffeb3b' ||
    fillNorm === 'rgb(255,235,59)' ||
    fillNorm === 'yellow' ||
    fillNorm === '#fde047' ||
    fillNorm === 'rgb(253,224,71)'
  );
}

function formatElapsedTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CrosswordArchive({
  puzzles,
}: {
  puzzles: CrosswordPuzzle[];
}) {
  const crosswordRef = useRef<CrosswordImperative>(null);
  const boardWrapperRef = useRef<HTMLDivElement>(null);

  const [selectedId, setSelectedId] = useState<string>(puzzles[0]?.id ?? '');
  const [solvedByPuzzle, setSolvedByPuzzle] = useState<
    Record<string, Record<string, boolean>>
  >({});
  const [activeClue, setActiveClue] = useState<ActiveClueState | null>(null);
  const [lastSelectedCell, setLastSelectedCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const selectedPuzzle = useMemo(
    () => puzzles.find((p) => p.id === selectedId) ?? puzzles[0],
    [puzzles, selectedId]
  );

  useEffect(() => {
    if (!selectedPuzzle || isCompleted) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [selectedPuzzle, isCompleted]);

  const getMatchesForCell = useCallback(
    (row: number, col: number): ActiveClueState[] => {
      if (!selectedPuzzle) return [];
      const matches: ActiveClueState[] = [];

      for (const [num, entry] of Object.entries(selectedPuzzle.data.across)) {
        if (
          row === entry.row &&
          col >= entry.col &&
          col < entry.col + entry.answer.length
        ) {
          matches.push({ direction: 'across', number: num, clue: entry.clue });
        }
      }

      for (const [num, entry] of Object.entries(selectedPuzzle.data.down)) {
        if (
          col === entry.col &&
          row >= entry.row &&
          row < entry.row + entry.answer.length
        ) {
          matches.push({ direction: 'down', number: num, clue: entry.clue });
        }
      }

      return matches;
    },
    [selectedPuzzle]
  );

  const syncClueFromBoard = useCallback(
    (preferredDirection?: 'across' | 'down') => {
      const wrapper = boardWrapperRef.current;
      if (!wrapper || !selectedPuzzle) return;

      const svg =
        wrapper.querySelector<SVGSVGElement>('.grid svg') ??
        wrapper.querySelector<SVGSVGElement>('svg');
      if (!svg) return;

      const allRects = Array.from(svg.querySelectorAll<SVGRectElement>('rect')).filter(
        (rect) => {
          const w = Number(rect.getAttribute('width') ?? 0);
          const h = Number(rect.getAttribute('height') ?? 0);
          return w > 0 && h > 0 && w < 200 && h < 200;
        }
      );

      if (allRects.length === 0) return;

      const xs = Array.from(
        new Set(allRects.map((r) => Number(r.getAttribute('x') ?? 0)))
      ).sort((a, b) => a - b);
      const ys = Array.from(
        new Set(allRects.map((r) => Number(r.getAttribute('y') ?? 0)))
      ).sort((a, b) => a - b);

      let focusedRect: SVGRectElement | undefined = allRects.find((rect) => {
        const fill = normalizeFill(
          rect.getAttribute('fill') || getComputedStyle(rect).fill
        );
        return isFocusHighlightFill(fill);
      });

      if (!focusedRect) {
        focusedRect = allRects.find((rect) => {
          const fill = normalizeFill(
            rect.getAttribute('fill') || getComputedStyle(rect).fill
          );
          return !isNeutralFill(fill);
        });
      }

      if (!focusedRect) return;

      const xVal = Number(focusedRect.getAttribute('x') ?? 0);
      const yVal = Number(focusedRect.getAttribute('y') ?? 0);
      const col = xs.indexOf(xVal);
      const row = ys.indexOf(yVal);

      if (row < 0 || col < 0) return;

      const matches = getMatchesForCell(row, col);
      if (matches.length === 0) return;

      const clickedSameCellAgain =
        lastSelectedCell?.row === row && lastSelectedCell?.col === col;

      let chosen: ActiveClueState | undefined;

      if (preferredDirection) {
        chosen =
          matches.find((m) => m.direction === preferredDirection) ?? matches[0];
      } else if (clickedSameCellAgain && matches.length > 1 && activeClue) {
        const oppositeDir = activeClue.direction === 'across' ? 'down' : 'across';
        chosen = matches.find((m) => m.direction === oppositeDir) ?? matches[0];
      } else if (activeClue) {
        chosen =
          matches.find((m) => m.direction === activeClue.direction) ?? matches[0];
      } else {
        chosen = matches[0];
      }

      setLastSelectedCell({ row, col });
      if (chosen) {
        setActiveClue(chosen);
      }
    },
    [activeClue, getMatchesForCell, lastSelectedCell, selectedPuzzle]
  );

  if (!selectedPuzzle) {
    return <p style={{ padding: '2rem' }}>No puzzles found in crosswords.xlsx.</p>;
  }

  const totalClues =
    Object.keys(selectedPuzzle.data.across).length +
    Object.keys(selectedPuzzle.data.down).length;

  const currentSolvedMap = solvedByPuzzle[selectedPuzzle.id] ?? {};
  const solvedCount = Object.values(currentSolvedMap).filter(Boolean).length;

  const handleSelectPuzzle = (newId: string) => {
    setSelectedId(newId);
    setActiveClue(null);
    setLastSelectedCell(null);
    setIsCompleted(false);
    setElapsedSeconds(0);
    setStatusMessage(null);
  };

  const handleClueSelected = (direction: string, number: string) => {
    const dir = direction === 'down' ? 'down' : 'across';
    const pool =
      dir === 'across'
        ? selectedPuzzle.data.across
        : selectedPuzzle.data.down;
    setActiveClue({
      direction: dir,
      number,
      clue: pool[Number(number)]?.clue ?? '',
    });
  };

  const handleToggleDirection = () => {
    if (!activeClue) return;
    const nextDir = activeClue.direction === 'across' ? 'down' : 'across';
    const pool =
      nextDir === 'across'
        ? selectedPuzzle.data.across
        : selectedPuzzle.data.down;

    if (pool[Number(activeClue.number)]) {
      setActiveClue({
        direction: nextDir,
        number: activeClue.number,
        clue: pool[Number(activeClue.number)].clue,
      });
    } else {
      syncClueFromBoard(nextDir);
    }
  };

  const handleAnswerCorrect = (
    direction: string,
    clueNumber: string,
    isCorrect: boolean
  ) => {
    const key = `${direction}-${clueNumber}`;
    setSolvedByPuzzle((prev) => ({
      ...prev,
      [selectedPuzzle.id]: {
        ...(prev[selectedPuzzle.id] ?? {}),
        [key]: isCorrect,
      },
    }));
  };

  const handleCrosswordCorrect = (isCorrect: boolean) => {
    setIsCompleted(isCorrect);
    if (isCorrect) {
      setStatusMessage(
        `Puzzle complete! Finished "${selectedPuzzle.title}" in ${formatElapsedTime(
          elapsedSeconds
        )}.`
      );
    }
  };

  const handleCheckProgress = () => {
    if (isCompleted || solvedCount === totalClues) {
      setStatusMessage(
        `Puzzle complete! All ${totalClues} clues solved in ${formatElapsedTime(
          elapsedSeconds
        )}.`
      );
      return;
    }
    setStatusMessage(
      solvedCount === 0
        ? `0 of ${totalClues} clues solved yet (${formatElapsedTime(
            elapsedSeconds
          )})—keep filling in the grid!`
        : `${solvedCount} of ${totalClues} clues solved so far (${formatElapsedTime(
            elapsedSeconds
          )}).`
    );
  };

  const handleCheckActiveClue = () => {
    if (!activeClue) {
      setStatusMessage('Select a tile or clue first to check that word.');
      return;
    }

    const pool =
      activeClue.direction === 'across'
        ? selectedPuzzle.data.across
        : selectedPuzzle.data.down;
    const entry = pool[Number(activeClue.number)];
    const wrapper = boardWrapperRef.current;

    if (!entry || !wrapper) {
      setStatusMessage('Could not check that clue right now.');
      return;
    }

    const svg =
      wrapper.querySelector<SVGSVGElement>('.grid svg') ??
      wrapper.querySelector<SVGSVGElement>('svg');
    if (!svg) return;

    const allRects = Array.from(svg.querySelectorAll<SVGRectElement>('rect')).filter(
      (rect) => {
        const w = Number(rect.getAttribute('width') ?? 0);
        const h = Number(rect.getAttribute('height') ?? 0);
        return w > 0 && h > 0 && w < 200 && h < 200;
      }
    );

    const xs = Array.from(
      new Set(allRects.map((r) => Number(r.getAttribute('x') ?? 0)))
    ).sort((a, b) => a - b);
    const ys = Array.from(
      new Set(allRects.map((r) => Number(r.getAttribute('y') ?? 0)))
    ).sort((a, b) => a - b);

    const textByCoord = new Map<string, string>();
    for (const rect of allRects) {
      const xVal = Number(rect.getAttribute('x') ?? 0);
      const yVal = Number(rect.getAttribute('y') ?? 0);
      const c = xs.indexOf(xVal);
      const r = ys.indexOf(yVal);
      if (r < 0 || c < 0) continue;

      const group = rect.closest('g');
      const texts = Array.from(group?.querySelectorAll('text') ?? []);
      const letterText =
        texts
          .map((t) => (t.textContent ?? '').trim())
          .find((txt) => /^[A-Za-z]$/.test(txt)) ?? '';

      textByCoord.set(`${r},${c}`, letterText.toUpperCase());
    }

    let typed = '';
    for (let i = 0; i < entry.answer.length; i++) {
      const r = activeClue.direction === 'down' ? entry.row + i : entry.row;
      const c = activeClue.direction === 'across' ? entry.col + i : entry.col;
      typed += textByCoord.get(`${r},${c}`) || '_';
    }

    const expected = entry.answer.toUpperCase();
    if (!typed.includes('_') && typed === expected) {
      setStatusMessage(
        `${activeClue.number} ${activeClue.direction.toUpperCase()} (${expected}) is right!`
      );
    } else if (!typed.includes('_')) {
      setStatusMessage(
        `${activeClue.number} ${activeClue.direction.toUpperCase()} is filled (${typed}), but doesn't match yet.`
      );
    } else {
      setStatusMessage(
        `${activeClue.number} ${activeClue.direction.toUpperCase()} has ${
          entry.answer.length
        } letters (${typed}).`
      );
    }
  };

  const handleReset = () => {
    crosswordRef.current?.reset();
    setSolvedByPuzzle((prev) => ({
      ...prev,
      [selectedPuzzle.id]: {},
    }));
    setActiveClue(null);
    setLastSelectedCell(null);
    setIsCompleted(false);
    setElapsedSeconds(0);
    setStatusMessage(null);
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1.25rem',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          border: '1px solid #d1d5db',
        }}
      >
        <label htmlFor="puzzle-select" style={{ fontWeight: 600 }}>
          Archive ({puzzles.length} puzzles):
        </label>
        <select
          id="puzzle-select"
          value={selectedPuzzle.id}
          onChange={(e) => handleSelectPuzzle(e.target.value)}
          style={{
            padding: '0.45rem 0.75rem',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            minWidth: '260px',
            cursor: 'pointer',
          }}
        >
          {puzzles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} — {p.theme}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>
            {selectedPuzzle.title}: {selectedPuzzle.theme}
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem', opacity: 0.85 }}>
            Clues solved: <strong>{solvedCount}</strong> / {totalClues} · Time:{' '}
            <strong>{formatElapsedTime(elapsedSeconds)}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCheckProgress}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              cursor: 'pointer',
            }}
          >
            Check Progress
          </button>
          <button
            type="button"
            onClick={handleCheckActiveClue}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              cursor: 'pointer',
            }}
          >
            Check Clue
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              cursor: 'pointer',
            }}
          >
            Reset Grid
          </button>
        </div>
      </div>

      <div
        aria-live="polite"
        style={{
          marginBottom: '1rem',
          padding: '0.85rem 1rem',
          borderRadius: '8px',
          border: '1px solid #d1d5db',
          minHeight: '3.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        {activeClue ? (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  fontSize: '0.85rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '999px',
                  border: '1px solid #9ca3af',
                }}
              >
                {activeClue.number} {activeClue.direction}
              </span>
              <span style={{ fontSize: '1rem', fontWeight: 500 }}>
                {activeClue.clue || 'Clue text unavailable for this entry.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleToggleDirection}
              style={{
                padding: '0.3rem 0.7rem',
                borderRadius: '6px',
                border: '1px solid #9ca3af',
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Switch to {activeClue.direction === 'across' ? 'Down' : 'Across'}
            </button>
          </>
        ) : (
          <span style={{ fontSize: '0.95rem', opacity: 0.8 }}>
            Click any tile in the grid or select a clue to view it here.
          </span>
        )}
      </div>

      {statusMessage && (
        <div
          role="status"
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            fontWeight: 600,
          }}
        >
          {statusMessage}
        </div>
      )}

      <div
        ref={boardWrapperRef}
        onClickCapture={() => setTimeout(() => syncClueFromBoard(), 20)}
        onKeyUpCapture={() => setTimeout(() => syncClueFromBoard(), 20)}
      >
        <Crossword
          key={selectedPuzzle.id}
          storageKey={`crossword-${selectedPuzzle.id}`}
          ref={crosswordRef}
          data={selectedPuzzle.data}
          onClueSelected={handleClueSelected}
          onAnswerCorrect={handleAnswerCorrect}
          onCrosswordCorrect={handleCrosswordCorrect}
        />
      </div>
    </main>
  );
}
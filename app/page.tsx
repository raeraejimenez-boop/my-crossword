'use client';

import React, { useRef } from 'react';
import Crossword, { CrosswordImperative } from '@jaredreisinger/react-crossword';

const puzzleData = {
  across: {
    1: {
      clue: 'Cloud platform hosting this puzzle',
      answer: 'VERCEL',
      row: 0,
      col: 0,
    },
    4: {
      clue: 'Popular React framework',
      answer: 'NEXT',
      row: 2,
      col: 1,
    },
  },
  down: {
    2: {
      clue: 'Copy a repository to your machine',
      answer: 'CLONE',
      row: 0,
      col: 3,
    },
    3: {
      clue: 'A flaw in computer code',
      answer: 'BUG',
      row: 1,
      col: 5,
    },
  },
};

export default function Home() {
  const crosswordRef = useRef<CrosswordImperative>(null);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-100 text-gray-900">
      <h1 className="text-3xl font-bold mb-6">My Custom Crossword</h1>

      <div className="w-full max-w-2xl bg-white p-6 rounded-xl shadow-md">
        <Crossword
          ref={crosswordRef}
          data={puzzleData}
          onCrosswordCorrect={(isCorrect: boolean) => {
            if (isCorrect) {
              alert('You solved the puzzle!');
            }
          }}
        />
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={() => crosswordRef.current?.fillAllAnswers()}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 font-medium text-sm"
        >
          Reveal Answers
        </button>
        <button
          onClick={() => crosswordRef.current?.reset()}
          className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 font-medium text-sm"
        >
          Clear Grid
        </button>
      </div>
    </main>
  );
}

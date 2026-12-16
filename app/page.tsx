import { Suspense } from 'react';
import { connection } from 'next/server';
import { loadPuzzlesFromExcel } from '../lib/loadPuzzlesFromExcel';
import CrosswordArchive from '../components/CrosswordArchive';

async function PuzzleLoader() {
  await connection();
  const puzzles = await loadPuzzlesFromExcel();
  return <CrosswordArchive puzzles={puzzles} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<p style={{ padding: '2rem' }}>Loading puzzles...</p>}>
      <PuzzleLoader />
    </Suspense>
  );
}
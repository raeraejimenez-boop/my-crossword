'use client';

import React, { useMemo, useRef, useState } from 'react';
import Crossword, { CrosswordImperative } from '@jaredreisinger/react-crossword';

const puzzleData = {
  across: {
    1: {
      clue: 'The only English football club that has won UWCL',
      answer: 'ARSENAL',
      row: 0,
      col: 0,
    },
    3: {
      clue: 'Quranic entity made of smokeless fire',
      answer: 'DJINN',
      row: 0,
      col: 8,
    },
    5: {
      clue: '______ Smalls',
      answer: 'BIGGIE',
      row: 0,
      col: 15,
    },
    8: {
      clue: 'Role for Alec Guinness and Ewan McGregor',
      answer: 'OBIWAN',
      row: 2,
      col: 0,
    },
    10: {
      clue: 'Trojan War hero, or a four-time European Cup football club',
      answer: 'AJAX',
      row: 2,
      col: 17,
    },
    11: {
      clue: 'Crime and Punishment author',
      answer: 'DOSTOEVSKY',
      row: 3,
      col: 8,
    },
    14: {
      clue: 'First law of motion formulator',
      answer: 'NEWTON',
      row: 4,
      col: 1,
    },
    16: {
      clue: 'Suffix for "sail" or "act"',
      answer: 'OR',
      row: 4,
      col: 8,
    },
    19: {
      clue: 'Disney character voiced by James Earl Jones and Aaron Pierre',
      answer: 'MUFASA',
      row: 5,
      col: 13,
    },
    21: {
      clue: 'Hiligaynon folk song that Dr. Trinity Santos sang in The Pitt',
      answer: 'ILIILI',
      row: 7,
      col: 0,
    },
    23: {
      clue: 'Wimbledon Winner 2026',
      answer: 'NOSKOVA',
      row: 7,
      col: 14,
    },
    25: {
      clue: "NASA's successor to the Apollo program",
      answer: 'ARTEMIS',
      row: 8,
      col: 6,
    },
    26: {
      clue: "Philippines women's national football team captain",
      answer: 'HALILONG',
      row: 10,
      col: 0,
    },
    28: {
      clue: 'Also known as Watan al-Jazāʾir',
      answer: 'ALGERIA',
      row: 10,
      col: 10,
    },
    31: {
      clue: 'Anfield football club nickname',
      answer: 'REDS',
      row: 12,
      col: 17,
    },
    34: {
      clue: 'La Reina',
      answer: 'ALEXIAPUTELLAS',
      row: 13,
      col: 2,
    },
    37: {
      clue: "Roman sun god, or Peru's currency after the #22 down",
      answer: 'SOL',
      row: 14,
      col: 16,
    },
    41: {
      clue: 'Body of Christ, Latin',
      answer: 'HOSTIA',
      row: 16,
      col: 0,
    },
    42: {
      clue: 'A grandchild or an elder in Filipino; also an island off Negros Oriental famous for sea turtles',
      answer: 'APO',
      row: 16,
      col: 7,
    },
    43: {
      clue: 'Character occupation in Atmosphere by Taylor Jenkins Reid',
      answer: 'ASTRONAUT',
      row: 16,
      col: 12,
    },
    45: {
      clue: "Archaic past tense of 'leap'",
      answer: 'LEPT',
      row: 18,
      col: 0,
    },
    46: {
      clue: 'Silence of the Lambs villain',
      answer: 'HANNIBAL',
      row: 18,
      col: 5,
    },
    48: {
      clue: 'Venerate deeply or a Boston silversmith',
      answer: 'REVERE',
      row: 18,
      col: 14,
    },
    49: {
      clue: "Highest international goal scorer in women's football",
      answer: 'SINCLAIR',
      row: 20,
      col: 0,
    },
    50: {
      clue: 'Other name for Montenegro',
      answer: 'CRNAGORA',
      row: 20,
      col: 11,
    },
  },
  down: {
    2: {
      clue: 'Patch Adams, movie actor',
      answer: 'ROBINWILLIAMS',
      row: 0,
      col: 1,
    },
    4: {
      clue: "I'm just a girl standing in front of a boy, asking him to love her.",
      answer: 'NOTTINGHILL',
      row: 0,
      col: 11,
    },
    6: {
      clue: 'Color, but also Baird of "The Ballad of Songbirds and Snakes"',
      answer: 'GRAY',
      row: 0,
      col: 17,
    },
    7: {
      clue: 'Currency of Bulgaria',
      answer: 'LEV',
      row: 1,
      col: 14,
    },
    9: {
      clue: 'Much ___ About Nothing',
      answer: 'ADO',
      row: 2,
      col: 8,
    },
    12: {
      clue: 'A Clockwork _____',
      answer: 'ORANGE',
      row: 3,
      col: 9,
    },
    13: {
      clue: "Freddy Krueger's street",
      answer: 'ELM',
      row: 3,
      col: 13,
    },
    15: {
      clue: 'Prepare the ground',
      answer: 'TILL',
      row: 4,
      col: 4,
    },
    17: {
      clue: 'Last name of the original Miss Saigon star and a prominent opposition of #20 down',
      answer: 'SALONGA',
      row: 4,
      col: 18,
    },
    18: {
      clue: "'You shall not pass!' foe in 'The Fellowship of the Ring'",
      answer: 'BALROG',
      row: 5,
      col: 7,
    },
    20: {
      clue: 'New Society architect for short, dictator',
      answer: 'MARCOSSR',
      row: 6,
      col: 20,
    },
    22: {
      clue: "Deity worshiped at Cusco's Coricancha temple; currency",
      answer: 'INTI',
      row: 7,
      col: 3,
    },
    24: {
      clue: 'Tragic king of Thebes; a complex',
      answer: 'OEDIPUS',
      row: 7,
      col: 15,
    },
    27: {
      clue: 'Rock-type snake Pokemon',
      answer: 'ONIX',
      row: 10,
      col: 5,
    },
    29: {
      clue: 'British nobleman ranking below a marquis',
      answer: 'EARL',
      row: 10,
      col: 13,
    },
    30: {
      clue: '1963 Bell System rollout; also 68th Grammy Album of the Year',
      answer: 'DTMF',
      row: 12,
      col: 10,
    },
    32: {
      clue: 'English top flight football league',
      answer: 'EPL',
      row: 12,
      col: 18,
    },
    33: {
      clue: 'Last Czar of Russia',
      answer: 'NICHOLAS',
      row: 13,
      col: 0,
    },
    35: {
      clue: 'Bob Fosse Broadway Musical',
      answer: 'PIPPIN',
      row: 13,
      col: 8,
    },
    36: {
      clue: "Sobriquet adopted by Luiz Inácio da Silva in 1982 (meaning 'squid' in Portuguese)",
      answer: 'LULA',
      row: 13,
      col: 12,
    },
    38: {
      clue: 'Serena Williams won this six times',
      answer: 'USOPEN',
      row: 15,
      col: 2,
    },
    39: {
      clue: "Composer of the 'Mass in B Minor' and 'Toccata and Fugue in D Minor'",
      answer: 'BACH',
      row: 15,
      col: 5,
    },
    40: {
      clue: 'And the rest, for short',
      answer: 'ETC',
      row: 15,
      col: 20,
    },
    44: {
      clue: 'Earth in Latin',
      answer: 'TERRA',
      row: 16,
      col: 14,
    },
    47: {
      clue: 'Also Tyrion Lannister',
      answer: 'IMP',
      row: 18,
      col: 9,
    },
  },
};

export default function CrosswordPage() {
  const crosswordRef = useRef<CrosswordImperative>(null);
  const [solvedClues, setSolvedClues] = useState<Record<string, boolean>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const totalClues = useMemo(
    () => Object.keys(puzzleData.across).length + Object.keys(puzzleData.down).length,
    []
  );

  const solvedCount = useMemo(
    () => Object.values(solvedClues).filter(Boolean).length,
    [solvedClues]
  );

  const handleAnswerCorrect = (
    direction: string,
    clueNumber: string,
    isCorrect: boolean
  ) => {
    const key = `${direction}-${clueNumber}`;
    setSolvedClues((prev) => ({
      ...prev,
      [key]: isCorrect,
    }));
  };

  const handleCrosswordCorrect = (isCorrect: boolean) => {
    setIsCompleted(isCorrect);
    if (isCorrect) {
      setStatusMessage('Puzzle complete! Every clue solved.');
    }
  };

  const handleCheckProgress = () => {
    if (isCompleted || solvedCount === totalClues) {
      setStatusMessage(`Puzzle complete! All ${totalClues} clues solved.`);
      return;
    }

    if (solvedCount === 0) {
      setStatusMessage(
        `0 of ${totalClues} clues solved yet—keep filling in the grid!`
      );
      return;
    }

    setStatusMessage(
      `Nice progress: ${solvedCount} of ${totalClues} clues solved so far.`
    );
  };

  const handleReset = () => {
    crosswordRef.current?.reset();
    setSolvedClues({});
    setIsCompleted(false);
    setStatusMessage(null);
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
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
            Custom Crossword
          </h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem', opacity: 0.85 }}>
            Clues solved: <strong>{solvedCount}</strong> / {totalClues}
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

      <Crossword
        ref={crosswordRef}
        data={puzzleData}
        onAnswerCorrect={handleAnswerCorrect}
        onCrosswordCorrect={handleCrosswordCorrect}
      />
    </main>
  );
}

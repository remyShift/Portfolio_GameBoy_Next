'use client';

import { type CSSProperties, useEffect } from 'react';

// Why: Next.js sends this file with every page, so its styles stay here. A stylesheet or a font would be
// downloaded by visitors who never see an error.
const BODY_STYLE: CSSProperties = {
  display: 'flex',
  minHeight: '100dvh',
  margin: 0,
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1rem',
  background: '#09090b',
  color: '#f8fafc',
  fontFamily: 'monospace',
  textAlign: 'center',
};

const BUTTON_STYLE: CSSProperties = {
  border: 0,
  borderRadius: '0.25rem',
  padding: '0.75rem 1rem',
  background: '#5c131d',
  color: '#f8e9d9',
  font: 'inherit',
};

// It replaces a root layout that failed, so it stands alone and stacks both languages.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={BODY_STYLE}>
        <title>Error | Portfolio remyShift</title>
        <h1>Oops, an error</h1>
        <p>Something broke. Try again or go back to home.</p>
        <h2 lang="fr">Oups, une erreur</h2>
        <p lang="fr">Quelque chose a cassé. Réessaie ou reviens sur l&apos;accueil.</p>
        <button type="button" onClick={reset} style={BUTTON_STYLE}>
          Réessayer / Try again
        </button>
      </body>
    </html>
  );
}

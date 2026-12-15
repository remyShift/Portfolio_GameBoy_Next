import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Press_Start_2P } from 'next/font/google';
import styles from './global-not-found.module.css';

const pressStart2P = Press_Start_2P({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pressStart2P',
});

export const metadata: Metadata = {
  title: '404 | Portfolio remyShift',
  icons: { icon: '/assets/icons/gameboy.ico' },
};

// Why: this page answers without rendering any route, so it does not know the language. It stacks both.
export default function GlobalNotFound() {
  return (
    <html lang="en" className={pressStart2P.variable}>
      <body className={styles.body}>
        <h1 lang="fr" className={`${styles.title} ${styles.blink}`}>
          404 - Page non trouvée
        </h1>
        <h2 className={styles.subtitle}>404 - Page not found</h2>
        <Analytics />
      </body>
    </html>
  );
}

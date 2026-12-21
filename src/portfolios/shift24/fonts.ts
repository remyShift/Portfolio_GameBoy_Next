import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';

// What the page says, and the ticket.
export const plexSans = IBM_Plex_Sans({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-plex-sans' });
export const plexMono = IBM_Plex_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-plex-mono' });
// The logo of the shop.
export const archivo = Archivo({
  weight: '800',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-archivo',
});

/** Every family of the shop, for the root of its pages. */
export const FONT_VARIABLES = [plexSans, plexMono, archivo].map(({ variable }) => variable).join(' ');

import { Press_Start_2P } from 'next/font/google';
import localFont from 'next/font/local';

export const gillSans = localFont({
  src: [
    {
      path: '../../../public/fonts/GillSans/GillSansC.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/GillSans-Bold/GillSansC-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/GillSans-Italic/GillSansC-Italic.ttf',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../../../public/fonts/GillSans-BoldItalic/GillSansC-BoldItalic.ttf',
      weight: '700',
      style: 'italic',
    },
  ],
  variable: '--font-gillSans',
});

export const pressStart2P = Press_Start_2P({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-pressStart2P',
});

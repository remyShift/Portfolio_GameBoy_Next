import styles from './wheel.module.css';

// Why drawn: an iPhone shows the characters of the suits as emoji.
const CORNERS = {
  spade:
    'M12 2C9 7 3 10 3 15a4.5 4.5 0 0 0 7.6 3.3C10.5 20 9.8 21.3 8.5 22.5h7C14.2 21.3 13.5 20 13.4 18.3A4.5 4.5 0 0 0 21 15C21 10 15 7 12 2Z',
  diamond: 'M12 1.5 20 12l-8 10.5L4 12Z',
  heart: 'M12 22C9 17 3 13.5 3 8.2a4.8 4.8 0 0 1 9-2.3 4.8 4.8 0 0 1 9 2.3C21 13.5 15 17 12 22Z',
  club: 'M12 2.5a4.25 4.25 0 1 1 0 8.5 4.25 4.25 0 1 1 0-8.5ZM7.25 9.5a4.25 4.25 0 1 1 0 8.5 4.25 4.25 0 1 1 0-8.5ZM16.75 9.5a4.25 4.25 0 1 1 0 8.5 4.25 4.25 0 1 1 0-8.5ZM11 12h2c0 4 .8 7.4 3 10.5H8c2.2-3.1 3-6.5 3-10.5Z',
  again: 'M12 5a7.5 7.5 0 1 0 7.5 7.5h-3A4.5 4.5 0 1 1 12 8v3.5l6.5-5L12 1.5Z',
  back: 'M9 3.5 2.5 9.5 9 15.5V11h6a4 4 0 0 1 0 8H7v3h8a7 7 0 0 0 0-14H9Z',
};

interface PlayingCardProps {
  label: string;
  /** In its corner, over the drawing. */
  rank?: string;
  corner: keyof typeof CORNERS;
  className?: string | undefined;
  onClick: () => void;
}

/** A button that looks like a card, put on the table or half out of a sleeve. */
export default function PlayingCard({ label, rank, corner, className = '', onClick }: PlayingCardProps) {
  return (
    <button type="button" className={`${styles.card} ${className}`} onClick={onClick}>
      <span aria-hidden="true" className={styles.corner}>
        {rank}
        <svg viewBox="0 0 24 24">
          <path d={CORNERS[corner]} />
        </svg>
      </span>
      {label}
    </button>
  );
}

import type { Button, Buttons } from '../buttons';
import { holdWithPointer, WITHOUT_FOCUS_NOR_MENU } from './holdWithPointer';
import { FOCUS_RING, HELD, SCROLLED_OVER, TOUCH_ZONE } from './styles';

interface PushButtonProps {
  button: Button;
  buttons: Buttons;
  isReadyToPlay: boolean;
  label: string;
  style: React.CSSProperties;
  /** For a button that turns something on or off. */
  isOn?: boolean;
}

export default function PushButton({ button, buttons, isReadyToPlay, label, style, isOn }: PushButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOn}
      className={`${TOUCH_ZONE} ${isReadyToPlay ? HELD : SCROLLED_OVER} ${FOCUS_RING} cursor-pointer`}
      style={style}
      {...(isReadyToPlay ? holdWithPointer(buttons, () => button) : WITHOUT_FOCUS_NOR_MENU)}
      onClick={({ detail }) => {
        // Why: 0 is a click without a pointer, from the keyboard or a screen reader. A pointer already held the button.
        if (detail === 0 || !isReadyToPlay) buttons.tap(button);
      }}
    />
  );
}

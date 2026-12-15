import type { Button, Buttons } from '../buttons';
import { FOCUS_RING, HELD, SCROLLED_OVER, TOUCH_ZONE } from './styles';
import { usePointerPress } from './usePointerPress';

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
  const pointerPress = usePointerPress({ buttons, isReadyToPlay, buttonUnder: () => button });

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOn}
      className={`${TOUCH_ZONE} ${isReadyToPlay ? HELD : SCROLLED_OVER} ${FOCUS_RING} cursor-pointer`}
      style={style}
      {...pointerPress}
      onClick={(event) => {
        pointerPress.onClick(event);
        // Why: 0 is a click without a pointer, from the keyboard or a screen reader.
        if (event.detail === 0) buttons.tap(button);
      }}
    />
  );
}

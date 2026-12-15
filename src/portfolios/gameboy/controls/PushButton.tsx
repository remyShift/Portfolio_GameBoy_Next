import type { Button, Buttons } from '../buttons';
import { holdWithPointer } from './holdWithPointer';
import { FOCUS_RING, TOUCH_ZONE } from './styles';

interface PushButtonProps {
  button: Button;
  buttons: Buttons;
  label: string;
  style: React.CSSProperties;
  /** For a button that turns something on or off. */
  isOn?: boolean;
}

export default function PushButton({ button, buttons, label, style, isOn }: PushButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isOn}
      className={`${TOUCH_ZONE} ${FOCUS_RING} cursor-pointer`}
      style={style}
      {...holdWithPointer(buttons, () => button)}
      onClick={({ detail }) => {
        // Why: 0 is a click without a pointer, from the keyboard or a screen reader. A pointer already held the button.
        if (detail === 0) buttons.tap(button);
      }}
    />
  );
}

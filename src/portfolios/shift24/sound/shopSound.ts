import { createSwitchSetting } from '@/lib/switchSetting';

/** Whether the shop may be heard, on the next visits too. */
export const shopSound = createSwitchSetting({ storageKey: 'shift24-sound-on', isOnByDefault: true });

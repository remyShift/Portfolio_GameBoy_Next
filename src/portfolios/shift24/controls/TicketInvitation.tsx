import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';
import Hint from './Hint';

/** At the till, whose ticket comes over the scene as the page goes on. */
export default function TicketInvitation({ tour, text }: { tour: Tour; text: string }) {
  return useObservable(tour.stop) === 'till' ? <Hint>{text}</Hint> : null;
}

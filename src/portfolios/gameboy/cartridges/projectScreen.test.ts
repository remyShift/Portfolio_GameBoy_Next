import { describe, expect, it } from 'vitest';
import type { Button } from '../buttons';
import { type Outcome, outcomeOf, type ProjectView, TITLE_SCREEN } from './projectScreen';

const WITH_A_LINK = { pageCount: 2, hasLink: true };
const WITHOUT_LINK = { pageCount: 2, hasLink: false };
const ON_THE_LINK: ProjectView = { kind: 'title', choice: 'link' };

function press(buttons: Button[], project = WITH_A_LINK): Outcome {
  return buttons.reduce<Outcome>(({ view }, button) => outcomeOf(view, button, project), { view: TITLE_SCREEN });
}

describe('the title screen of a project', () => {
  it('reads the first page with A', () => {
    expect(press(['a'])).toEqual({ view: { kind: 'reading', page: 0 } });
  });

  it('opens the link with A once it is chosen, and stays there', () => {
    expect(press(['right'])).toEqual({ view: ON_THE_LINK });
    expect(press(['right', 'a'])).toEqual({ view: ON_THE_LINK, request: 'open-link' });
  });

  it.each(['up', 'down', 'left', 'right'] as const)('goes from one choice to the other with %s', (direction) => {
    expect(press([direction]).view).toEqual(ON_THE_LINK);
    expect(press([direction, direction]).view).toEqual(TITLE_SCREEN);
  });

  it('only offers to read without a link', () => {
    expect(press(['right'], WITHOUT_LINK).view).toEqual(TITLE_SCREEN);
  });
});

describe('the pages of a project', () => {
  it('go on with A, right or down', () => {
    for (const button of ['a', 'right', 'down'] as const) {
      expect(press(['a', button]).view).toEqual({ kind: 'reading', page: 1 });
    }
  });

  it('go back with left or up, as far as the title', () => {
    expect(press(['a', 'a', 'left']).view).toEqual({ kind: 'reading', page: 0 });
    expect(press(['a', 'up']).view).toEqual(TITLE_SCREEN);
  });

  it('end on the last one', () => {
    expect(press(['a', 'a', 'right']).view).toEqual({ kind: 'reading', page: 1 });
  });

  it('end with the link, or take the cartridge out when there is none', () => {
    expect(press(['a', 'a', 'a'])).toEqual({ view: { kind: 'reading', page: 1 }, request: 'open-link' });
    expect(press(['a', 'a', 'a'], WITHOUT_LINK).request).toBe('eject');
  });
});

describe('on every screen of a project', () => {
  it.each([[[]], [['right']], [['a']]] as Button[][][])('B takes the cartridge out after %j', (buttons) => {
    expect(press([...buttons, 'b']).request).toBe('eject');
  });

  it.each(['select', 'light'] as const)('%s changes nothing', (button) => {
    expect(press(['a', button])).toEqual(press(['a']));
  });
});

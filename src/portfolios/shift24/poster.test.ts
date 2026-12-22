import { describe, expect, it } from 'vitest';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import { posterOf } from './poster';

describe('the poster on the doors', () => {
  it('says the title of the page: the name, then the rest on two lines of about the same length', () => {
    expect(posterOf(fr.shift24.title)).toEqual({ name: 'Rémy Cassagne', lines: ['développeur', 'par obstination'] });
    expect(posterOf(en.shift24.title)).toEqual({
      name: 'Rémy Cassagne',
      lines: ['developer by', 'sheer stubbornness'],
    });
  });
});

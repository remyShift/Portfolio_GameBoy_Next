/** What the poster on the doors of the shop says. */
export interface PosterWords {
  name: string;
  lines: [string, string];
}

/** The title of the page, as "Name, what they do", cut to be read from the other side of the street. */
export function posterOf(title: string): PosterWords {
  const [name = title, role = ''] = title.split(', ');
  return { name, lines: cutInTwo(role) };
}

/** Between two words, where the longest of both lines is the shortest. */
function cutInTwo(text: string): [string, string] {
  const words = text.split(' ');
  const cuts = words.map((_, count): [string, string] => [
    words.slice(0, count).join(' '),
    words.slice(count).join(' '),
  ]);
  const longest = (lines: [string, string]) => Math.max(...lines.map(({ length }) => length));
  return cuts.reduce((best, cut) => (longest(cut) < longest(best) ? cut : best));
}

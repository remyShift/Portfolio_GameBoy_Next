# The page holds the words of both languages and changes in place

Changing the language used to open the page again. The language is part of the address and of the root layout, so Next.js built everything anew: the scene went away, its model was read again, and a result of the wheel was lost. Now only the words change. The scene stays on the screen, and the visitor keeps their place: the console as it was, the floor, the door that is open, the wheel and what it gave.

The server still makes one page for each language, at its own address, in HTML that is only in that language. That page also hands the browser the words of the other one, next to its own. `src/language/` knows which of the two is read. A change of language replaces the words, then what is around them: the language of the document, the title of the tab, the address, and the cookie that tells the server which page to open next time.

The link to the other language is a real link. Without JavaScript, or in another tab, it opens the page of that language. Otherwise the press stays on the page, and so does the focus.

## Considered Options

- **The language out of the root layout, and a navigation of Next.js between the two:** rejected. Next.js keeps what is in a layout, but mounts a page again when a part of its address changes, and the scene is in the page. The scene would have to move into the layout, which does not know the page. The words would also come from the server, after the press.
- **Asking the server for the other words at the press:** rejected. A visitor on a slow connection would wait, or get nothing, to save 3 to 4 kB, compressed.
- **Both languages in the JavaScript:** rejected. Every page is close to its limit of weight, and the words that depend on the day are chosen by the server (ADR 0009).
- **Hiding the reload behind an image, as between the wheel and another portfolio (ADR 0002):** rejected. The place of the visitor would still be lost.

## Consequences

- A page takes a `Translated` record of its words, made by `inEveryLanguage`, and reads it with `useWords`. A portfolio that takes the words of one language only would not change, and nothing would warn: a new one starts from there.
- A scene that writes words draws them again when they change, in the same canvas, or frees the former ones: the screen of the GameBoy, the plates and the shouts of the building.
- A text may take fewer pages in the other language. The console then shows the last one.
- The portfolio under the wheel sleeps in the HTML of the server (ADR 0002). The state of the language is an object that never changes, for React to leave that HTML alone, and the portfolio wakes in the language of its page, then changes at once.
- The address is replaced, not added: the back button leads to the page before, as it did. A page that comes back as it was kept takes the last language chosen, and so does the wheel when the back button opens it again (ADR 0002).
- The HTML is 3 to 4 kB heavier, compressed. The JavaScript is 2 kB lighter: the browser no longer needs the links of next-intl.
- The rest of the head, such as the description and the canonical address, does not change with the words. Only robots read it, and each address serves its own.
- A change of language no longer counts as a page seen in Vercel Analytics.

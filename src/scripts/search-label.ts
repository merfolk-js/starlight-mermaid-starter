// Names the search button after all that it shows, such as "Search Ctrl K", for
// src/components/Search.astro. Starlight names it "Search", and someone who says what they see to
// their computer couldn't press it. On a phone it shows only an icon, and keeps Starlight's name.

const button = document.querySelector('button[data-open-modal]');
const words = [...(button?.querySelectorAll('span, kbd kbd') ?? [])].filter(
  (word) => word.getClientRects().length > 0,
);
// Starlight writes them with no space between them. The button is a flexbox, so these don't show.
for (const word of words) word.after(' ');
if (words.length > 0) {
  button?.setAttribute('aria-label', words.map((word) => word.textContent.trim()).join(' '));
}

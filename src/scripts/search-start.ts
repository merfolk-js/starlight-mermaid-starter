// Moves the pages to start from into the search dialog, for src/components/Search.astro. The dialog
// is Starlight's and has no slot for them.

const start = document.querySelector<HTMLTemplateElement>('#search-start');
if (start) {
  document.querySelector('site-search .dialog-frame')?.append(start.content.cloneNode(true));
}

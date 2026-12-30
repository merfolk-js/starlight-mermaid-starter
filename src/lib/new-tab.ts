/**
 * For each link to another site in a component: `<a href="https://…" {...NEW_TAB}>`. theme.css tells
 * a screen reader that the link opens in a new tab.
 */
export const NEW_TAB = { target: '_blank', rel: 'noopener' } as const;

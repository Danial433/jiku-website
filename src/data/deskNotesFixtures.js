/*
  Sample Desk Notes for reviewing the reader in development
  (?desk-fixtures=sample, see src/composables/useDeskNotes.js).
  Placeholder writing, not real posts; never loaded in production builds.

  Note shape (what GET /notes returns for published notes):
    id          stable string, never reused
    title       optional
    body        plain text; a blank line starts a new paragraph
    lang        language the note was written in ("en" or "fr")
    link        optional: { href } for an https link, or { app } for a Jiku OS
                app; label is optional
    publishedAt ISO date-time
*/
export const deskNoteFixtures = [
  {
    id: "fixture-one-liner",
    body: "spent more time picking a wallpaper than actually doing anything on my desktop today.",
    lang: "en",
    publishedAt: "2026-12-06T21:14:00Z"
  },
  {
    id: "fixture-link-app",
    body: "updated the manga shelf, it finally shows covers.",
    lang: "en",
    link: { app: "hobbies" },
    publishedAt: "2026-12-02T10:02:00Z"
  },
  {
    id: "fixture-long-entry",
    title: "a long sample entry",
    body:
      "this is a sample long entry, here to check how the reader handles several paragraphs.\n\n" +
      "the window should scroll instead of growing, and the text should stay easy to read at any width. " +
      "lines this long are a good test for wrapping on a phone, where the note gets the whole window.\n\n" +
      "a third paragraph, so the scroll is obvious even on a big screen. " +
      "nothing here is real, it all gets replaced when the publishing api is live.\n\n" +
      "and a last short one.",
    lang: "en",
    publishedAt: "2026-11-24T18:40:00Z"
  },
  {
    id: "fixture-link-external",
    body: "un exemple de note en français, avec un lien très long pour vérifier qu’il passe à la ligne.",
    lang: "fr",
    link: { href: "https://example.com/a/very/long/path/that/should/wrap/inside/the/note/page/instead/of/overflowing" },
    publishedAt: "2026-11-03T08:15:00Z"
  }
];

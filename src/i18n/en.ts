// The app's interface text in English: the source every other language is translated from.
// Interface text only. Prayers, Scripture and liturgical texts stay in src/content and need approved translations,
// never machine translation.
export const en = {
  "nav.primary": "Primary navigation",
  "nav.primaryMobile": "Mobile primary navigation",
  "nav.today": "Today",
  "nav.today.aria": "Today",
  "nav.pray": "Pray",
  "nav.pray.aria": "Pray",
  "nav.read": "Read",
  "nav.read.aria": "Read",
  "nav.learn": "Learn",
  "nav.learn.aria": "Learn",
  "nav.me": "Me",
  "nav.me.aria": "Me",

  "header.help": "Help now",
  "header.reset.aria": "Prayer for a hard moment",
  "header.menu": "Open menu",

  "pray.title": "Pray",
  "learn.title": "Learn",
  "me.title": "Me",
  "read.title": "Read",
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

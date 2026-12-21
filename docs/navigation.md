# Navigation

How the app is laid out, and the one header every page below a tab uses.

## The five tabs

Every place belongs to one tab, and that tab is lit while it is open.

### Today `/today`

- One column, each thing said once: the day's icon, whole, with the feast and one red line (the season, the fast, the tone) that opens the fast's or feast's page; the prayer for the hour, the one filled button; the readings with one verse; the saints of the day, whose saved lives open in place; a word from the Fathers
- What belongs to one day or one person shows only when it has something to say: a feast greeting, name day, memorials, your patron, names to remember, your rule, prayers due for review, a backup reminder. One invitation at a time comes last
- Help now is in the header of every tab and holds the prayers for anger, fear, temptation, weariness and pride. Prayer reminders are in the menu. Favorites, My rule and Recent are on Me

### Pray `/pray`

- Morning, evening and night prayers `/pray?tab=daily&begin=morning` (and `evening`, `night`). Invite, beside the star, sends someone a link that opens the same prayers
- Jesus Prayer `/pray?tab=counter`
- Lectio Divina `/pray?tab=lectio`
- Services `/pray?tab=services`
- Prayer texts `/pray?tab=prayers`
- Confession `/pray?tab=prep`
- Holy Communion `/pray?tab=communion`
- Family `/pray?tab=family`
- Sleep `/pray?tab=sleep`
- Pray before you scroll `/pause`, a quiet page with one Jesus Prayer for a phone automation, set up from Install and share
- Western Rite parishes also see the Western offices, Rosary and Angelus, novenas and the Way of the Cross under `/pray?tab=...`

### Read `/read`

- Pray and Read open on picture tiles, and Learn on a page of contents, with the prayer search above them. Read's tiles are the three below, and each opens with Read as its parent row. The old `/readings` address opens the daily readings
- Daily readings `/read?read=daily`
- Bible `/read?read=bible`
- Reading plans `/read?read=plans`

### Learn `/learn`

- Next step, with its suggested path and Seasons and paths (the four fasts, then the short guided paths) `/learn?tab=path`, `/learn?tab=challenges`
- Becoming Orthodox `/learn?tab=welcome` (for Eastern Catholics it sits under More as How people become Orthodox)
- The Western Rite Mass, for Western Rite parishes `/learn?tab=mass`
- Saint stories `/learn?tab=stories`
- Lives and name days `/saints`
- Prayers to the saints `/saint-prayers`, each saint at `/saints/<slug>`
- Faith at work, or On duty for those who serve `/learn?tab=serve`
- Life and service guide `/field-manual`, opened from Faith at work
- Learn by heart `/learn?tab=byheart`
- Questions and answers `/learn?tab=qa`
- Divine Liturgy `/learn?tab=liturgy`
- Hymns of the day `/learn?tab=hymns`
- Feasts and fasts `/feasts`, each at `/feasts/<slug>` and `/fasts/<slug>`. A fast's page is its one home: today's day of the fast, its prayer, every day, the feast at the end, an invitation to keep it with someone and the media fast switch. Today and Seasons and paths link to it
- Philokalia guide `/philokalia`
- Find a parish `/learn?tab=parish`, which links the first-visit guide (`/learn?tab=welcome&stage=visit`) and, for students and young adults, OCF (and Y2AM for the Greek Orthodox Archdiocese)
- Audio `/learn?tab=audio`
- Library `/learn?tab=library`

### Me `/me`

- `/me` itself is a set of shelves, each a heading that opens its full list and a row of cards under it that scrolls sideways on a phone and wraps on a wide screen: Rule of prayer (the three hours at their moments, then the added prayers; the heading opens `/me?tab=rule`), Favorites `/me?view=favorites`, Recently opened `/me?view=recent`, and Saved for offline `/me?view=offline` (the kept days of the calendar and any reader's saved recordings, shown only when something is kept). Prayer list, Journal, Prayer groups and the app pages follow as plain lists
- Rule of prayer `/me?tab=rule`, with the prayers the person added to their daily prayers ("My added prayers", and "Add a prayer"); "When you pray" (a moment and time for each hour, one reminder each, "Set with my priest", and "Print or save" for the whole rule)
- Prayer list `/me?tab=names`
- Journal `/me?tab=journal`
- Prayer groups `/me?tab=groups`
- Settings `/settings`
- Data and backup `/privacy`
- Install and share `/download`
- About `/about`
- Release notes `/release-notes`, under About
- Privacy Policy, Terms of Use and Cookies `/privacy-policy`, `/terms`, `/cookies`, under About

## The page header

Every page below a tab starts with `PageHead` (`src/components/app/PageHead.tsx`). Open practices inside a hub use `SectionBackBar`, which draws the same `PageHead`.

From top to bottom:

1. The parent row, when the page has a parent. A plain text link in ink-soft with a small left chevron, 44px tall, inside `nav aria-label="Breadcrumb"`. It reads the parent's name ("Pray", "Learn", "Me", "About", "Feasts and fasts", "Prayers to the saints").
2. The title, as the page's only `h1`, at `--text-title`. It wraps and is never cut off. It has `id="page-title"` and `tabIndex={-1}` so focus can be moved to it (see Focus and titles below). Up to three quiet actions sit on the same row (outline or ghost buttons, size `sm` or `icon`). The favorite star goes here.
3. The page's one-line lead, only if the page already has one. No eyebrow above the title and no subtitle under it.

```tsx
<PageHead title="Settings" parent={{ to: "/me", label: "Me" }} />

// An open practice in a hub, with its star
<SectionBackBar backTo="/learn" backLabel="Learn" title="Audio" favoriteTo="/learn?tab=audio" />
```

| Prop | Type | Use |
| --- | --- | --- |
| `title` | `string` | The page's plain name, the same words as the row or tile that opens it |
| `parent` | `{ to: string; label: string }` | The place one level up. Leave it out on hubs |
| `actions` | `ReactNode` | Up to three quiet buttons |
| `className` | `string` | Spacing only, such as `margin-bottom: 0` when a lead line follows |

When to give a parent row:

- A practice inside Pray, Learn or Me gets its hub (`/pray`, `/learn`, `/me`).
- A page with its own address gets the hub that lists it: Settings, Data and backup, Install and About go to Me. Lives of the Saints, the Life and service guide, the Philokalia guide and the two Church year indexes go to Learn.
- Release notes and the policy pages go to About.
- A feast or fast goes to Feasts and fasts. A saint's prayer goes to Prayers to the saints.
- The five hubs have no parent row. Their title is the tab's name.

## Focus and titles

`RouteMetaSync` (`src/components/app/RouteMetaSync.tsx`) runs on every address change.

- After a move to another page, or to another view inside a hub (`/pray` to `/pray?tab=services`), it moves focus to `#page-title` without scrolling, so a screen reader reads the new page's name. On a page with no `PageHead` focus goes to its first `h1`, or to `#main-content` if it has none.
- It leaves focus alone on the first page of a visit, while a dialog is open, in a text field, and on the same page when the control that changed the address is still on screen (a radio or tab list that writes `?tab=`).
- Sheets in the header keep that focus when a choice in them opens a page, instead of returning it to the header button.
- Each page gets its own document title: the public pages from `src/lib/routeMeta.ts`, the five hubs, Settings and the Philokalia guide by name ("Pray | Nepsis Shield"), and a view inside a hub by its heading ("Jesus Prayer | Nepsis Shield").

## Rules

- One place per thing. A practice has one tile or row, in one hub. Other screens may link to it, but they open that same address.
- The address matches the lit tab. A page under `/me?tab=...` lights Me. A page with its own address lights the tab whose hub lists it.
- Every page past the landing page has the tab bar. Pages with their own address sit inside `RouteShell`.
- Hubs have no parent row.
- One `h1` per page, from `PageHead`. Sections below it start at `h2`.

// The steps of Sleep: a settling line, then short prayers for the night. "note" is an instruction shown after a
// prayer, not said with it.

export type SleepStep = { title: string; body: string; note?: string; prayer: boolean };

export const SLEEP_STEPS: SleepStep[] = [
  {
    title: "Settle",
    body: "Put the phone down if you can. Breathe slowly and make the sign of the Cross.",
    prayer: false,
  },
  {
    title: "Evening prayer",
    body: "O Lord our God, forgive me all the sins I have committed this day in word, deed, and thought; for Thou art good and lovest mankind.",
    prayer: true,
  },
  {
    title: "Entrust the night",
    body: "Into Thy hands, O Lord Jesus Christ, I commend my soul and body. Bless me, have mercy on me, and grant me peaceful sleep.",
    prayer: true,
  },
  {
    title: "Jesus Prayer",
    body: "Lord Jesus Christ, Son of God, have mercy on me, a sinner.",
    note: "Repeat slowly until the timer ends or you fall asleep.",
    prayer: true,
  },
];

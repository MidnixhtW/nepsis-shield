import type { ResponderMode } from "@/lib/responderMode";

// The Life and Service Guide's situations and role briefs. Kept apart from the page so the prayer search can list them.
// The one source for role briefs: Learn's "Prayers by calling" links to these on /field-manual.

export type ManualEntry = {
  id: string;
  title: string;
  subtitle: string;

  prayer: string;
  practice: string[];
};

export type RoleSection = {
  mode: ResponderMode;
  title: string;
  focus: string;
  prayer: string;
  checklist: string[];
  /** What to do once the call, shift or watch is over. */
  after: string;
};

export const roleSections: RoleSection[] = [
  {
    mode: "civilian",
    title: "Everyday life",
    focus: "Ordinary life, family, work, school, stress, grief, decisions, and one faithful next step at a time.",
    prayer: "Lord Jesus Christ, steady my heart in ordinary life. Teach me to pray simply, speak truthfully, love patiently, and do the next right thing with peace. Amen.",
    checklist: ["Pause before reacting: breathe once and pray simply.", "Choose one faithful next step at home, work, school, or with family.", "Ask for pastoral, professional, or trusted help when burdens are too heavy."],
    after: "Unclench your hands, thank God for one mercy, and return to one simple duty.",
  },
  {
    mode: "military",
    title: "Military",

    focus: "Mission, lawful obedience, restraint, unit care, and returning home without hardening the heart.",
    prayer: "Lord Jesus Christ, guard me in danger, steady me under orders, and keep my strength obedient to mercy, truth, and lawful duty. Protect my unit and those we are sent to defend. Amen.",
    checklist: [
      "Check orders, gear, buddy, and conscience.",
      "Obey lawful command without surrendering mercy.",
      "Pray for your unit by name when possible.",
      "After a death, or the use of force: do not carry this alone or in silence. Go to your priest and to confession. The Church has received soldiers since the beginning.",
    ],
    after: "Secure your gear, thank God for preservation, pray for your unit, and hand over what you cannot carry alone.",
  },
  {
    mode: "law",
    title: "Law enforcement",
    focus: "Command presence without contempt; clear words, truthful reports, restrained force, and dignity where possible.",
    prayer: "Lord Jesus Christ, guard my mind, my words, and my hands. Make me watchful without fear, firm without anger, and merciful without weakness. Amen.",
    checklist: ["Lower your voice before contact.", "Scan hands, exits, partners, and bystanders.", "Choose the least forceful lawful option that protects life."],
    after: "Unclench your jaw, thank God for any life preserved, and name one truthful thing before replaying the scene.",
  },
  {
    mode: "fire",
    title: "Fire & rescue",
    focus: "Courage with crew discipline; speed without panic; humility after the save.",
    prayer: "Lord of mercy, give me courage without recklessness, speed without panic, and love for every soul we are sent to protect. Amen.",
    checklist: ["Breathe before entry or action.", "Check assignment, air, exit, and crew.", "Afterward, offer the injured and rescued to God."],
    after: "Wash up slowly, check on your crew, and offer the names of the injured and the rescued to God.",
  },
  {
    mode: "ems",
    title: "EMS / medical",
    focus: "Clinical calm, truthful documentation, and seeing the patient as an icon of God under pressure.",
    prayer: "Christ the Physician, steady my hands and clear my mind. Help me treat this person, not only the problem, with skill, patience, and mercy. Amen.",
    checklist: ["Scene safe, gloves, first impression.", "Let the protocol carry what emotion cannot.", "Say one human sentence to patient or family when possible."],
    after: "Drink water, document truthfully, and release what was never yours to command.",
  },
  {
    mode: "dispatch",
    title: "Dispatch / comms",
    focus: "A calm voice between panic and help; location, danger, need, and a heart protected from despair.",
    prayer: "Lord Jesus Christ, make my voice calm, my listening sharp, and my heart protected from despair. Guide the responders I cannot see. Amen.",
    checklist: ["Lower your shoulders before answering.", "Clarify location, danger, and need.", "Let silence return between calls when possible."],
    after: "Stand if you can, breathe out slowly, and pray for the caller and for the units by role if you do not know their names.",
  },
  {
    mode: "custody",
    title: "Corrections / custody",
    focus: "Order without cruelty; restraint, vigilance, and remembrance that every confined person remains a person.",
    prayer: "Lord, set a guard over my mouth and my temper. Help me keep order with justice, restraint, and remembrance of every person’s dignity. Amen.",
    checklist: ["Enter the unit with a settled face.", "Use fewer words when provoked.", "Leave the unit at the gate after shift."],
    after: "Leave the unit at the gate, pray for those still inside, and do one kind thing at home on purpose.",
  },
  {
    mode: "chaplain",
    title: "Chaplain / peer support",
    focus: "Presence before answers; listening, permission, prayer when welcome, and healthy boundaries after trauma.",
    prayer: "Holy Spirit, teach me when to speak, when to be silent, and when to simply remain. Make me a servant of peace and not the center of the moment. Amen.",
    checklist: ["Arrive small and listen first.", "Ask permission before prayer or counsel.", "Consult support instead of carrying every sorrow alone."],
    after: "Write down one boundary, one grief and one gratitude, and place all three before God.",
  },
];

export const manualEntries: ManualEntry[] = [
  {
    id: "morning-watch",
    title: "Morning watch",
    subtitle: "Begin the day before duty begins.",
    prayer: "Lord Jesus Christ, Son of God, guard my mind, steady my hands, and make my heart attentive today. Let my words be truthful, my courage humble, and my strength used for mercy. Amen.",
    practice: ["Make the sign of the Cross slowly.", "Pray the Jesus Prayer three times.", "Name one concrete act of mercy for the day."],
  },
  {
    id: "under-stress",
    title: "Under stress",
    subtitle: "When pressure, fear, or anger spikes.",
    prayer: "Lord Jesus Christ, Son of God, have mercy on me, a sinner. Quiet what is disordered in me. Give me one clear breath, one honest word, and one faithful next step. Amen.",
    practice: ["Breathe slowly before speaking.", "Do the next right thing; do not solve the whole future at once.", "If you are in immediate danger, seek safety and help first."],
  },
  {
    id: "for-courage",
    title: "For courage",
    subtitle: "Faithfulness when you are afraid.",
    prayer: "Lord, teach me courage without cruelty, confidence without pride, and endurance without hardness of heart. Let me fear sin more than hardship, and let me love You above comfort. Amen.",
    practice: ["Remember: Christian courage is cruciform, not reckless.", "Ask for humility before asking for victory.", "Protect the vulnerable whenever it is within your power."],
  },
  {
    id: "wounded-sick",
    title: "For the wounded and sick",
    subtitle: "For injury, illness, trauma, and those who care for them.",
    prayer: "O Physician of souls and bodies, visit Your servants who suffer. Strengthen the wounded, guide those who treat them, comfort those who wait, and grant healing according to Your mercy. Amen.",
    practice: ["Pray by name when possible.", "Offer practical help: presence, transport, food, calls, quiet support.", "Encourage professional and pastoral care; do not carry trauma alone."],
  },
  {
    id: "departed",
    title: "For the departed",
    subtitle: "When remembering the dead and grieving with hope.",
    prayer: "O Lord, remember Your servants who have departed this life. Grant them rest where there is no pain, sorrow, or sighing, but life everlasting, and comfort all who mourn in the hope of the Resurrection. Amen.",
    practice: ["Say their names before God.", "Grieve, and remember that Christ is risen.", "Ask a priest or pastor about memorial prayers and services."],
  },
  {
    id: "after-danger",
    title: "Thanksgiving after danger",
    subtitle: "Return thanks before moving on too quickly.",
    prayer: "Glory to You, O God, for preserving us through danger seen and unseen. Receive our thanks, heal what has been wounded, forgive our sins, and teach us to live the time given to us with repentance and love. Amen.",
    practice: ["Give thanks even if the day was imperfect or frightening.", "Check on others after the adrenaline fades.", "Write one sentence of gratitude before sleep."],
  },
];

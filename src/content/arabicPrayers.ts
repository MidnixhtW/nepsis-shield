// Short prayers in Arabic as Melkite and Antiochian parishes pray them, with the English beside each.

export type ArabicPrayer = { title: string; arabic: string; english: string };

export const ARABIC_PRAYERS: ArabicPrayer[] = [
  {
    title: "Trisagion",
    arabic: "قُدُّوسٌ الله، قُدُّوسٌ القَوِيّ، قُدُّوسٌ الذي لا يَموت، ارحَمنا.",
    english: "Holy God, Holy Mighty, Holy Immortal, have mercy on us. (Three times)",
  },
  {
    title: "Our Father",
    arabic:
      "أبانا الذي في السماوات، ليتقدَّسِ اسمُك، ليأتِ ملكوتُك، لتكُنْ مشيئتُك، كما في السماء كذلك على الأرض. خبزَنا الجوهريَّ أعطِنا اليوم، واغفِرْ لنا ذنوبَنا كما نغفرُ نحن لمن أساءَ إلينا، ولا تُدخِلْنا في تجربة، لكن نجِّنا من الشرّير.",
    english: "Our Father, who art in heaven, hallowed be Thy name. Thy kingdom come, Thy will be done, on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us. And lead us not into temptation, but deliver us from the evil one.",
  },
  {
    title: "Paschal greeting",
    arabic: "المسيحُ قام! حقًّا قام!",
    english: "Christ is risen! Truly He is risen!",
  },
];

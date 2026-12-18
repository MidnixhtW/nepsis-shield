// The icon the app keeps for a saint, when it has one: St Nicholas the Wonderworker, St George, the Archangel Michael
// (and the Synaxis of the Archangels), the Theotokos, the Forerunner. Every other saint has no picture, so a page
// shows a lettered plate or nothing. Other saints who share a name (Nicholas of Japan, Mary of Egypt, the Archangel
// Gabriel) never borrow these icons.
export type PatronArtKey = "nicholas" | "george" | "michael" | "theotokos" | "theophany";

export function patronArt(name: string): PatronArtKey | null {
  const n = name.toLowerCase();
  if (/nicholas/.test(n) && !/japan|zhicha|planas|kabasilas/.test(n)) return "nicholas";
  if (/george/.test(n) && !/choziba|hozeva/.test(n)) return "george";
  if (/michael/.test(n) && /archangel/.test(n)) return "michael";
  if (/archangels|bodiless/.test(n)) return "michael";
  if (/theotokos|virgin mary|mother of god/.test(n) || /^(st\.?|saint|holy)?\s*mary$/.test(n.trim())) return "theotokos";
  if (/john the baptist|forerunner/.test(n)) return "theophany";
  return null;
}

/** The first letter of the saint's own name, for a lettered plate: "St. Basil the Great" gives "B". */
export function saintInitial(name: string) {
  const own = name
    .replace(/\([^)]*\)/g, " ")
    .replace(
      /\b(saints?|st\.?|holy|great|greatmartyr|martyrs?|hieromartyr|apostles?|and|evangelist|archangels?|righteous|venerable|blessed|elders?|nativity|dormition|synaxis|protection|of|the)\b/gi,
      " ",
    )
    .trim();
  const letter = (own || name).match(/[A-Za-z]/)?.[0];
  return (letter ?? "?").toUpperCase();
}

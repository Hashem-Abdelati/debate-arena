export const TURN_ORDER = [
  { turnType: "OPENING" as const, speakerSide: "PRO" as const, orderIndex: 0, timeLimitSeconds: 90, characterLimit: 300, label: "Pro Opening" },
  { turnType: "OPENING" as const, speakerSide: "CON" as const, orderIndex: 1, timeLimitSeconds: 90, characterLimit: 300, label: "Con Opening" },
  { turnType: "REBUTTAL" as const, speakerSide: "PRO" as const, orderIndex: 2, timeLimitSeconds: 90, characterLimit: 300, label: "Pro Rebuttal" },
  { turnType: "REBUTTAL" as const, speakerSide: "CON" as const, orderIndex: 3, timeLimitSeconds: 90, characterLimit: 300, label: "Con Rebuttal" },
  { turnType: "CLOSING" as const, speakerSide: "PRO" as const, orderIndex: 4, timeLimitSeconds: 60, characterLimit: 200, label: "Pro Closing" },
  { turnType: "CLOSING" as const, speakerSide: "CON" as const, orderIndex: 5, timeLimitSeconds: 60, characterLimit: 200, label: "Con Closing" },
];

export const CATEGORIES = [
  "Politics", "Technology", "Science", "Culture", "Sports",
  "Economics", "Philosophy", "Entertainment", "Food", "Work", "Other",
];

export const AFFILIATIONS = {
  Political: ["Democrat", "Republican", "Independent", "Libertarian"],
  "Personality / Houses": ["Gryffindor", "Slytherin", "Ravenclaw", "Hufflepuff"],
  "Debate Tags": ["Cereal First", "Milk First", "Pineapple Pizza", "No Pineapple"],
};

export const ALL_AFFILIATIONS = Object.values(AFFILIATIONS).flat();

export const PRO_COLOR = "text-cyan-400";
export const CON_COLOR = "text-orange-400";
export const PRO_BG = "bg-cyan-500/10 border-cyan-500/30";
export const CON_BG = "bg-orange-500/10 border-orange-500/30";

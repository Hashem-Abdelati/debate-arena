export const TURN_STRUCTURE = [
  { turnType: "OPENING" as const, speakerSide: "PRO" as const, orderIndex: 0, timeLimitSeconds: 90, characterLimit: 300, label: "Pro Opening" },
  { turnType: "OPENING" as const, speakerSide: "CON" as const, orderIndex: 1, timeLimitSeconds: 90, characterLimit: 300, label: "Con Opening" },
  { turnType: "REBUTTAL" as const, speakerSide: "PRO" as const, orderIndex: 2, timeLimitSeconds: 90, characterLimit: 300, label: "Pro Rebuttal" },
  { turnType: "REBUTTAL" as const, speakerSide: "CON" as const, orderIndex: 3, timeLimitSeconds: 90, characterLimit: 300, label: "Con Rebuttal" },
  { turnType: "CLOSING" as const, speakerSide: "PRO" as const, orderIndex: 4, timeLimitSeconds: 60, characterLimit: 200, label: "Pro Closing" },
  { turnType: "CLOSING" as const, speakerSide: "CON" as const, orderIndex: 5, timeLimitSeconds: 60, characterLimit: 200, label: "Con Closing" },
];

export const AFFILIATIONS = [
  { group: "Political", items: ["Democrat", "Republican", "Independent", "Libertarian"] },
  { group: "Houses", items: ["Gryffindor", "Slytherin", "Ravenclaw", "Hufflepuff"] },
  { group: "Debate Tags", items: ["Cereal First", "Milk First", "Pineapple Pizza", "No Pineapple"] },
];

export const CATEGORIES = [
  "Technology", "Politics", "Society", "Philosophy", "Science",
  "Food", "Work", "Education", "Environment", "Culture", "Sports", "Other"
];

export const AFFILIATION_COLORS: Record<string, string> = {
  Democrat: "bg-blue-600/20 text-blue-400 border-blue-600/30",
  Republican: "bg-red-600/20 text-red-400 border-red-600/30",
  Independent: "bg-purple-600/20 text-purple-400 border-purple-600/30",
  Libertarian: "bg-yellow-600/20 text-yellow-400 border-yellow-600/30",
  Gryffindor: "bg-orange-600/20 text-orange-400 border-orange-600/30",
  Slytherin: "bg-emerald-600/20 text-emerald-400 border-emerald-600/30",
  Ravenclaw: "bg-indigo-600/20 text-indigo-400 border-indigo-600/30",
  Hufflepuff: "bg-amber-600/20 text-amber-400 border-amber-600/30",
  "Cereal First": "bg-cyan-600/20 text-cyan-400 border-cyan-600/30",
  "Milk First": "bg-pink-600/20 text-pink-400 border-pink-600/30",
  "Pineapple Pizza": "bg-lime-600/20 text-lime-400 border-lime-600/30",
  "No Pineapple": "bg-rose-600/20 text-rose-400 border-rose-600/30",
};

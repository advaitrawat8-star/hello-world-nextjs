export type Idea = {
  id: string;
  name: string;
  tagline: string;
  /** short emoji glyph used as the card sigil */
  glyph: string;
  /** two-stop gradient that themes the whole card */
  accent: [string, string];
  problem: string;
  whyUnsolved: string;
  aiAngle: string;
  /** real-world stakes, shown as a quick stat */
  stat: { value: string; label: string };
  /** key that maps to an interactive widget */
  widget:
    | "echovitals"
    | "doseguard"
    | "mendit"
    | "crowdsense"
    | "heirloom"
    | "tonguekeeper";
};

export const ideas: Idea[] = [
  {
    id: "echovitals",
    name: "EchoVitals",
    tagline: "Your voice is a vital sign.",
    glyph: "🩺",
    accent: ["#38bdf8", "#818cf8"],
    problem:
      "Dementia, Parkinson's and depression quietly change how a person speaks months before anyone notices — slower pacing, flatter tone, tiny hesitations. Families only catch it once it's obvious, and obvious is usually too late.",
    whyUnsolved:
      "Clinics test cognition once a year in a stressful room. Nobody is listening to the thousands of relaxed minutes people already spend on the phone with the people they love.",
    aiAngle:
      "An on-device model listens to ordinary calls (never the words, only the acoustics) and tracks vocal biomarkers over time. It nudges the family gently — \"Mom's speech changed this month\" — early enough to actually do something.",
    stat: { value: "55M", label: "people live with dementia, most caught late" },
    widget: "echovitals",
  },
  {
    id: "doseguard",
    name: "DoseGuard",
    tagline: "Six doctors. One body. Zero coordination.",
    glyph: "💊",
    accent: ["#f472b6", "#fb7185"],
    problem:
      "An older adult sees a cardiologist, a GP, a neurologist and a pharmacist — none of whom see the full list. Dangerous drug combinations slip through the cracks and send people to the ER.",
    whyUnsolved:
      "There's no single owner of the whole medication picture. Each prescriber optimizes their slice; nobody is accountable for the dangerous overlap between slices.",
    aiAngle:
      "Photograph every bottle. AI reads the labels, builds one living list, flags interactions and duplicate ingredients in plain language, and prepares a one-page brief the patient hands to any doctor.",
    stat: { value: "1 in 5", label: "ER visits in elders involve a drug interaction" },
    widget: "doseguard",
  },
  {
    id: "mendit",
    name: "MendIt",
    tagline: "Repair it, don't replace it.",
    glyph: "🔧",
    accent: ["#34d399", "#22d3ee"],
    problem:
      "A blender dies, a dryer squeals, a charger frays — and we bin it, because figuring out whether it's fixable takes more effort than buying new. Mountains of repairable electronics rot in landfills.",
    whyUnsolved:
      "Manufacturers profit from replacement, not repair. There's no neutral advisor that just tells you the honest cost of fixing the thing in your hands right now.",
    aiAngle:
      "Snap a photo and describe the symptom. AI identifies the model, diagnoses the likely fault, finds the exact part, estimates the cost-to-fix vs. cost-to-replace, and walks you through it step by step.",
    stat: { value: "62M tons", label: "of e-waste generated each year, ~20% recycled" },
    widget: "mendit",
  },
  {
    id: "crowdsense",
    name: "CrowdSense",
    tagline: "See the crush before it happens.",
    glyph: "🫂",
    accent: ["#fbbf24", "#fb923c"],
    problem:
      "Crowd crushes at concerts, festivals and pilgrimages kill people every year. By the time humans feel the danger, the crowd is already too dense to move.",
    whyUnsolved:
      "Existing CCTV is watched by tired humans looking for theft, not fluid dynamics. The signal that predicts a crush — density turning to turbulence — is invisible to the naked eye.",
    aiAngle:
      "AI reads existing camera feeds, measures crowd density and flow turbulence in real time, and warns organizers minutes before a danger zone forms — when there's still time to open a gate.",
    stat: { value: "minutes", label: "of early warning is all it takes to save lives" },
    widget: "crowdsense",
  },
  {
    id: "heirloom",
    name: "HeirLoom",
    tagline: "Knowledge shouldn't retire with the person.",
    glyph: "🧠",
    accent: ["#a78bfa", "#c084fc"],
    problem:
      "In countless small workshops and family businesses, one person knows how everything actually works — the machine's quirks, the supplier who never fails, the trick that isn't in any manual. Then they retire, and it's gone.",
    whyUnsolved:
      "Capturing tacit knowledge is awkward and slow. Nobody has time to sit a master down and ask the thousand small questions before they walk out the door.",
    aiAngle:
      "AI interviews the expert in short, natural conversations, asks the follow-ups a curious apprentice would, and turns decades of intuition into a searchable knowledge base the next generation can actually ask.",
    stat: { value: "10,000", label: "boomers retire every day, taking know-how with them" },
    widget: "heirloom",
  },
  {
    id: "tonguekeeper",
    name: "TongueKeeper",
    tagline: "A language dies every two weeks.",
    glyph: "🗣️",
    accent: ["#2dd4bf", "#4ade80"],
    problem:
      "Roughly half of the world's 7,000 languages will vanish this century. With each one goes a unique way of seeing the world — words for things no other language can name.",
    whyUnsolved:
      "Linguists are few and the clock is brutal. Often only a handful of elderly speakers remain, and there's no scalable way to record, structure and teach what's in their heads.",
    aiAngle:
      "AI learns from the last fluent speakers through gentle conversation, builds a grammar and dictionary as it listens, then becomes a patient tutor so children can learn the tongue of their grandparents.",
    stat: { value: "~3,000", label: "languages are endangered right now" },
    widget: "tonguekeeper",
  },
];

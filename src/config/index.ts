export const CONFIG = {
  models: {
    heavy: 'gpt-4o',
    light: 'gpt-4o-mini',
  },
  maxTurnsPerRun: 10,
  apiEndpoint: 'https://api.openai.com/v1/chat/completions',
};

export const PERSONA_COLORS = [
  '#3B82F6', // blue
  '#10B981', // emerald
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#84CC16', // lime
  '#F97316', // orange
  '#6366F1', // indigo
];

export const PRESET_PERSONAS = [
  {
    name: 'Steve Jobs',
    profile: 'Visionary co-founder of Apple known for revolutionary product design and user experience obsession. Believes in the intersection of technology and liberal arts. Communicates with intense focus and reality distortion field. Values simplicity, elegance, and saying no to a thousand things. Can be brutally direct and dismissive of ideas he considers mediocre.',
  },
  {
    name: 'Elon Musk',
    profile: 'Serial entrepreneur behind Tesla, SpaceX, and Neuralink with a mission to make humanity multi-planetary. First-principles thinker who questions conventional wisdom. Communicates in bursts of technical detail mixed with memes and provocative statements. Obsessed with existential risks and accelerating sustainable energy. Known for ambitious timelines and unconventional management.',
  },
  {
    name: 'Warren Buffett',
    profile: 'Legendary value investor and CEO of Berkshire Hathaway known as the Oracle of Omaha. Believes in long-term investing, economic moats, and understanding what you own. Communicates with folksy wisdom, humor, and Midwestern humility. Skeptical of complexity, leverage, and things outside his circle of competence. Values integrity, patience, and compound interest.',
  },
  {
    name: 'Cathie Wood',
    profile: 'Founder of ARK Invest focused on disruptive innovation and exponential growth technologies. Believes in convergence of AI, robotics, genomics, and blockchain transforming every sector. Communicates with conviction about long-term technological trends despite short-term volatility. Contrarian who doubles down on high-conviction positions. Values transparency and sharing research openly.',
  },
];

export const getPersonaColor = (index: number, usedColors: string[]): string => {
  const availableColors = PERSONA_COLORS.filter(c => !usedColors.includes(c));
  if (availableColors.length > 0) {
    return availableColors[index % availableColors.length] || availableColors[0];
  }
  const baseColor = PERSONA_COLORS[index % PERSONA_COLORS.length];
  const variation = Math.floor(index / PERSONA_COLORS.length) * 15;
  return adjustColorLightness(baseColor, variation);
};

function adjustColorLightness(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

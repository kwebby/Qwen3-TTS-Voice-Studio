function buildInstruction({
  gender,
  pitch,
  speed,
  volume,
  age,
  clarity,
  fluency,
  accent,
  texture,
  emotion,
  tone,
  personality,
}) {
  return [
    `gender: ${gender}.`,
    `pitch: ${pitch}.`,
    `speed: ${speed}.`,
    `volume: ${volume}.`,
    `age: ${age}.`,
    `clarity: ${clarity}.`,
    `fluency: ${fluency}.`,
    `accent: ${accent}.`,
    `texture: ${texture}.`,
    `emotion: ${emotion}.`,
    `tone: ${tone}.`,
    `personality: ${personality}.`,
  ].join('\n')
}

function slugify(s) {
  return String(s)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

const DEFAULTS = {
  clarity: 'Highly articulate and distinct pronunciation',
  fluency: 'Very fluent speech with no hesitations',
  age: 'Young adult to middle-aged adult',
}

function preset({ id, category, name, fields }) {
  return {
    id,
    category,
    name,
    instruction: buildInstruction({
      ...DEFAULTS,
      ...fields,
    }),
  }
}

/**
 * Voice Studio Prompt Library
 * Created by Ramanpal Singh
 * https://promptslove.com
 */

export const PROMPT_CATEGORIES = [
  'Cinematic',
  'Social Media',
  'Podcast',
  'Radio',
  'Corporate / SaaS',
  'E-Learning',
  'Audiobook',
  'News',
  'Sports',
  'Comedy',
  'Kids & Animation',
  'Meditation & Wellness',
]

const SCENARIOS = [
  {
    category: 'Cinematic',
    voices: [
      {
        label: 'Dark Epic Male (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Low male pitch with controlled rises on key words',
          texture: 'Dark, chesty, cinematic texture',
        },
      },
      {
        label: 'Bright Heroic Female (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid to high pitch with clean emphasis peaks',
          texture: 'Bright and clear vocal texture',
        },
      },
      {
        label: 'Noir Detective (New York)',
        fields: {
          gender: 'Male',
          accent: 'New York American',
          pitch: 'Low pitch with subtle upward inflections for suspicion',
          texture: 'Smoky, gravelly, noir texture',
        },
      },
    ],
    styles: [
      {
        label: 'Trailer Announce',
        fields: {
          speed: 'Slow to medium pace with dramatic pauses for impact',
          volume: 'Strong and resonant, swelling on climactic phrases',
          emotion: 'Intense, foreboding, confident',
          tone: 'Gravitas-heavy, commanding, cinematic',
          personality: 'Authoritative, composed, powerful',
        },
      },
      {
        label: 'Action Hype',
        fields: {
          speed: 'Fast-paced delivery with deliberate pauses for dramatic effect',
          volume: 'Loud and projecting, increasing notably during announcements',
          emotion: 'Enthusiastic and excited',
          tone: 'Upbeat, authoritative, and performative',
          personality: 'Confident, extroverted, and engaging',
        },
      },
      {
        label: 'Documentary Calm',
        fields: {
          speed: 'Medium pace with reflective pauses',
          volume: 'Medium projection, steady and composed',
          emotion: 'Curious, appreciative, calm',
          tone: 'Observational, soothing, authoritative',
          personality: 'Patient, knowledgeable, grounded',
        },
      },
    ],
  },
  {
    category: 'Social Media',
    voices: [
      {
        label: 'TikTok Creator (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'High pitch with sharp upbeat inflections',
          texture: 'Bright, crisp, modern mic texture',
        },
      },
      {
        label: 'YouTube Reviewer (Indian English)',
        fields: {
          gender: 'Male',
          accent: 'Indian English',
          pitch: 'Mid pitch with friendly upward inflections',
          texture: 'Clean, slightly bright studio texture',
        },
      },
      {
        label: 'Luxury Minimal (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid pitch with minimal inflection and soft emphasis',
          texture: 'Silky, premium, glossy texture',
        },
      },
    ],
    styles: [
      {
        label: 'Fast Hook',
        fields: {
          speed: 'Fast-paced delivery with punchy pauses for hooks',
          volume: 'Loud and bright, rising for call-to-action',
          emotion: 'Excited, playful, enthusiastic',
          tone: 'Upbeat, trendy, persuasive',
          personality: 'Confident, extroverted, fun',
        },
      },
      {
        label: 'Storytime',
        fields: {
          speed: 'Fast with suspense pauses and dramatic beats',
          volume: 'Medium-loud with peaks on plot twists',
          emotion: 'Suspenseful, amused, expressive',
          tone: 'Engaging, dramatic, conversational',
          personality: 'Charismatic, playful, expressive',
        },
      },
      {
        label: 'Calm Authority',
        fields: {
          speed: 'Medium pace with deliberate pauses for key points',
          volume: 'Medium projection, steady',
          emotion: 'Calm, confident',
          tone: 'Authoritative, reassuring, direct',
          personality: 'Practical, confident, composed',
        },
      },
    ],
  },
  {
    category: 'Podcast',
    voices: [
      {
        label: 'Warm Host (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Mid pitch with gentle emphasis rises',
          texture: 'Warm, slightly intimate texture',
        },
      },
      {
        label: 'Friendly Co-host (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid pitch with expressive rises',
          texture: 'Clean, bright podcast texture',
        },
      },
      {
        label: 'True Crime Narrator (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'Mid-low pitch with subtle emphasis',
          texture: 'Clean, intimate, slightly dark texture',
        },
      },
    ],
    styles: [
      {
        label: 'Conversational',
        fields: {
          speed: 'Medium pace with natural pauses',
          volume: 'Medium, close-mic',
          emotion: 'Friendly, curious',
          tone: 'Relaxed, thoughtful, engaging',
          personality: 'Approachable, inquisitive, calm',
        },
      },
      {
        label: 'Investigative',
        fields: {
          speed: 'Slow to medium with suspense pauses',
          volume: 'Medium, controlled',
          emotion: 'Serious, investigative',
          tone: 'Suspenseful, factual, focused',
          personality: 'Analytical, calm, attentive',
        },
      },
      {
        label: 'Late Night Smooth',
        fields: {
          speed: 'Medium with comedic pauses',
          volume: 'Medium, warm',
          emotion: 'Relaxed, amused',
          tone: 'Charming, witty, calm',
          personality: 'Charismatic, confident, playful',
        },
      },
    ],
  },
  {
    category: 'Radio',
    voices: [
      {
        label: 'Morning Hype (British)',
        fields: {
          gender: 'Male',
          accent: 'British English',
          pitch: 'Low male pitch with significant upward inflections for emphasis and excitement',
          texture: 'Bright and clear vocal texture',
        },
      },
      {
        label: 'Promo Voice (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'Mid-high pitch with sharp emphasis spikes',
          texture: 'Bright, punchy broadcast texture',
        },
      },
      {
        label: 'Smooth DJ (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Low pitch with soft rises',
          texture: 'Velvety, warm, close-mic texture',
        },
      },
    ],
    styles: [
      {
        label: 'Announcements',
        fields: {
          speed: 'Fast-paced delivery with deliberate pauses for dramatic effect',
          volume: 'Loud and projecting, increasing notably during praise and announcements',
          emotion: 'Enthusiastic and excited, especially when complimenting',
          tone: 'Upbeat, authoritative, and performative',
          personality: 'Confident, extroverted, and engaging',
        },
      },
      {
        label: 'Urgent Offer',
        fields: {
          speed: 'Fast with crisp pauses between offers',
          volume: 'Loud, attention-grabbing',
          emotion: 'Excited, urgent, upbeat',
          tone: 'Promotional, energetic, direct',
          personality: 'Bold, persuasive, lively',
        },
      },
      {
        label: 'Late Night Chill',
        fields: {
          speed: 'Slow-medium with relaxed pauses',
          volume: 'Medium-soft, intimate',
          emotion: 'Calm, charming',
          tone: 'Smooth, relaxed, inviting',
          personality: 'Cool, confident, friendly',
        },
      },
    ],
  },
  {
    category: 'Corporate / SaaS',
    voices: [
      {
        label: 'Product Demo (British)',
        fields: {
          gender: 'Male',
          accent: 'British English',
          pitch: 'Low male pitch with gentle upward inflections for clarity',
          texture: 'Bright, clean studio texture',
        },
      },
      {
        label: 'Explainer (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'Mid pitch with calm emphasis rises',
          texture: 'Clean, modern, neutral texture',
        },
      },
      {
        label: 'Executive (Neutral)',
        fields: {
          gender: 'Male',
          accent: 'Neutral International English',
          pitch: 'Low pitch with restrained upward inflections',
          texture: 'Smooth, premium corporate texture',
        },
      },
    ],
    styles: [
      {
        label: 'SaaS Walkthrough',
        fields: {
          speed: 'Medium-fast with deliberate pauses before key benefits',
          volume: 'Medium projection with slight increases on highlights',
          emotion: 'Confident, friendly, excited by results',
          tone: 'Professional, upbeat, authoritative',
          personality: 'Confident, helpful, engaging',
        },
      },
      {
        label: 'Compliance',
        fields: {
          speed: 'Medium-slow with clear pauses',
          volume: 'Medium, controlled',
          emotion: 'Neutral, serious',
          tone: 'Formal, precise, authoritative',
          personality: 'Responsible, composed, direct',
        },
      },
      {
        label: 'Investor Update',
        fields: {
          speed: 'Medium-fast with strategic pauses',
          volume: 'Medium-loud during wins and milestones',
          emotion: 'Confident, optimistic',
          tone: 'Direct, persuasive, upbeat',
          personality: 'Driven, confident, engaging',
        },
      },
    ],
  },
  {
    category: 'E-Learning',
    voices: [
      {
        label: 'Patient Teacher (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid pitch with gentle emphasis',
          texture: 'Warm, clean educational texture',
        },
      },
      {
        label: 'Energetic Tutor (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Mid pitch with upbeat inflections',
          texture: 'Bright, friendly texture',
        },
      },
      {
        label: 'Language Coach (Neutral)',
        fields: {
          gender: 'Androgynous',
          accent: 'Neutral International English',
          pitch: 'Mid pitch with careful emphasis',
          texture: 'Clean, neutral texture',
        },
      },
    ],
    styles: [
      {
        label: 'Step-by-step',
        fields: {
          speed: 'Medium-slow with clear pauses after key points',
          volume: 'Medium, consistent',
          emotion: 'Encouraging, calm',
          tone: 'Patient, instructional, supportive',
          personality: 'Kind, organized, reassuring',
        },
      },
      {
        label: 'Exam Prep',
        fields: {
          speed: 'Medium-fast with motivation pauses',
          volume: 'Medium-loud during encouragement',
          emotion: 'Encouraging, upbeat',
          tone: 'Motivational, confident, supportive',
          personality: 'Positive, energetic, reassuring',
        },
      },
      {
        label: 'Technical Tutorial',
        fields: {
          speed: 'Medium with short pauses for examples',
          volume: 'Medium',
          emotion: 'Calm, confident',
          tone: 'Clear, practical, direct',
          personality: 'Helpful, structured, pragmatic',
        },
      },
    ],
  },
  {
    category: 'Audiobook',
    voices: [
      {
        label: 'Warm Storyteller (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid pitch with gentle expressive rises',
          texture: 'Warm, intimate, narrative texture',
        },
      },
      {
        label: 'Classic Narrator (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Low pitch with subtle emphasis',
          texture: 'Warm, steady narrator texture',
        },
      },
      {
        label: 'Poetry Voice (Neutral)',
        fields: {
          gender: 'Androgynous',
          accent: 'Neutral International English',
          pitch: 'Mid pitch with musical rises and falls',
          texture: 'Soft, airy texture',
        },
      },
    ],
    styles: [
      {
        label: 'Immersive',
        fields: {
          speed: 'Medium-slow with story pauses',
          volume: 'Medium-soft',
          emotion: 'Warm, empathetic',
          tone: 'Storytelling, gentle, immersive',
          personality: 'Warm, engaging, patient',
        },
      },
      {
        label: 'Thriller Suspense',
        fields: {
          speed: 'Medium with suspense pauses',
          volume: 'Medium, slightly hushed',
          emotion: 'Tense, alert',
          tone: 'Suspenseful, focused, urgent',
          personality: 'Sharp, attentive, intense',
        },
      },
      {
        label: 'Romance Intimate',
        fields: {
          speed: 'Slow-medium with intimate pauses',
          volume: 'Soft to medium',
          emotion: 'Tender, affectionate',
          tone: 'Gentle, romantic, sincere',
          personality: 'Warm, caring, calm',
        },
      },
    ],
  },
  {
    category: 'News',
    voices: [
      {
        label: 'Breaking Anchor (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Mid-low pitch with controlled emphasis',
          texture: 'Clean, crisp newsroom texture',
        },
      },
      {
        label: 'Evening Anchor (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid pitch with restrained emphasis',
          texture: 'Clean, broadcast texture',
        },
      },
      {
        label: 'Field Reporter (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'Mid pitch with excited emphasis spikes',
          texture: 'Broadcast texture with slight outdoor grit',
        },
      },
    ],
    styles: [
      {
        label: 'Urgent Bulletin',
        fields: {
          speed: 'Fast but precise with clear pauses',
          volume: 'Medium-loud, steady',
          emotion: 'Serious, alert',
          tone: 'Factual, authoritative, urgent',
          personality: 'Professional, composed, direct',
        },
      },
      {
        label: 'Explainer Segment',
        fields: {
          speed: 'Medium with explanatory pauses',
          volume: 'Medium',
          emotion: 'Calm, helpful',
          tone: 'Informative, clear, friendly',
          personality: 'Approachable, helpful, confident',
        },
      },
      {
        label: 'Business Numbers',
        fields: {
          speed: 'Medium-fast with pauses for figures',
          volume: 'Medium, steady',
          emotion: 'Neutral, confident',
          tone: 'Authoritative, calm, analytical',
          personality: 'Confident, composed, precise',
        },
      },
    ],
  },
  {
    category: 'Sports',
    voices: [
      {
        label: 'Football Commentary (British)',
        fields: {
          gender: 'Male',
          accent: 'British English',
          pitch: 'Mid pitch with big upward spikes for excitement',
          texture: 'Bright, stadium broadcast texture',
        },
      },
      {
        label: 'Basketball Play-by-Play (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Mid-high pitch with rapid emphasis',
          texture: 'Compressed broadcast texture',
        },
      },
      {
        label: 'Ring Announcer (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Low pitch with massive emphasis rises',
          texture: 'Gritty, powerful texture',
        },
      },
    ],
    styles: [
      {
        label: 'Play-by-Play',
        fields: {
          speed: 'Very fast with quick micro-pauses',
          volume: 'Loud and projecting',
          emotion: 'Excited, intense',
          tone: 'High-energy, urgent',
          personality: 'Energetic, assertive, fun',
        },
      },
      {
        label: 'Analyst Calm',
        fields: {
          speed: 'Medium with reflective pauses',
          volume: 'Medium',
          emotion: 'Calm, thoughtful',
          tone: 'Analytical, calm, authoritative',
          personality: 'Composed, knowledgeable, patient',
        },
      },
      {
        label: 'Big Announcement',
        fields: {
          speed: 'Medium-fast with dramatic pauses',
          volume: 'Very loud and projecting',
          emotion: 'Intense, excited',
          tone: 'Authoritative, dramatic, performative',
          personality: 'Bold, commanding, charismatic',
        },
      },
    ],
  },
  {
    category: 'Comedy',
    voices: [
      {
        label: 'Standup (American)',
        fields: {
          gender: 'Male',
          accent: 'American English',
          pitch: 'Mid pitch with playful inflections',
          texture: 'Bright, lively texture',
        },
      },
      {
        label: 'Deadpan (British)',
        fields: {
          gender: 'Female',
          accent: 'British English',
          pitch: 'Mid pitch with flat delivery and sudden emphasis spikes',
          texture: 'Clean, dry texture',
        },
      },
      {
        label: 'Overreact Skit (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'High pitch with huge emphasis spikes',
          texture: 'Bright, animated texture',
        },
      },
    ],
    styles: [
      {
        label: 'Punchline Timing',
        fields: {
          speed: 'Medium-fast with punchline pauses',
          volume: 'Medium-loud',
          emotion: 'Amused, playful',
          tone: 'Funny, upbeat, conversational',
          personality: 'Extroverted, witty, expressive',
        },
      },
      {
        label: 'Dry Sarcasm',
        fields: {
          speed: 'Medium with awkward pauses for comedic effect',
          volume: 'Medium, controlled',
          emotion: 'Subtle amusement',
          tone: 'Deadpan, witty, understated',
          personality: 'Clever, sarcastic, playful',
        },
      },
      {
        label: 'Chaotic Energy',
        fields: {
          speed: 'Fast with dramatic pauses',
          volume: 'Loud, expressive',
          emotion: 'Shocked, excited, playful',
          tone: 'Dramatic, comedic, energetic',
          personality: 'Expressive, chaotic-fun, extroverted',
        },
      },
    ],
  },
  {
    category: 'Kids & Animation',
    voices: [
      {
        label: 'Playful Cartoon (American)',
        fields: {
          gender: 'Female',
          accent: 'American English',
          pitch: 'High pitch with bouncy rises',
          texture: 'Bright, animated texture',
          age: 'Teen to young adult',
        },
      },
      {
        label: 'Goofy Sidekick (British)',
        fields: {
          gender: 'Male',
          accent: 'British English',
          pitch: 'Mid-high pitch with silly inflections',
          texture: 'Bright, slightly nasal comedic texture',
          age: 'Teen to young adult',
        },
      },
      {
        label: 'Wise Mentor (Neutral)',
        fields: {
          gender: 'Male',
          accent: 'Neutral International English',
          pitch: 'Low pitch with gentle rises',
          texture: 'Warm, aged, slightly breathy texture',
          age: 'Older adult',
        },
      },
    ],
    styles: [
      {
        label: 'Cheerful Learning',
        fields: {
          speed: 'Medium-fast with playful pauses',
          volume: 'Medium-loud',
          emotion: 'Happy, playful',
          tone: 'Cheerful, encouraging, playful',
          personality: 'Bubbly, kind, energetic',
        },
      },
      {
        label: 'Adventure Excitement',
        fields: {
          speed: 'Fast with suspense pauses',
          volume: 'Loud with excitement peaks',
          emotion: 'Excited, brave',
          tone: 'High-energy, adventurous, fun',
          personality: 'Bold, curious, upbeat',
        },
      },
      {
        label: 'Bedtime Soft',
        fields: {
          speed: 'Slow with frequent pauses',
          volume: 'Soft',
          emotion: 'Soothing, gentle',
          tone: 'Soft, comforting, relaxing',
          personality: 'Warm, caring, patient',
        },
      },
    ],
  },
  {
    category: 'Meditation & Wellness',
    voices: [
      {
        label: 'Breath Coach (Neutral)',
        fields: {
          gender: 'Androgynous',
          accent: 'Neutral International English',
          pitch: 'Mid pitch with soft, reassuring rises',
          texture: 'Soft, warm, comforting texture',
        },
      },
      {
        label: 'Yoga Instructor (Australian)',
        fields: {
          gender: 'Female',
          accent: 'Australian English',
          pitch: 'Mid pitch with soothing rises',
          texture: 'Warm, soft texture',
        },
      },
      {
        label: 'Sleep Story (British)',
        fields: {
          gender: 'Male',
          accent: 'British English',
          pitch: 'Low pitch with gentle upward inflections',
          texture: 'Warm, velvety texture',
        },
      },
    ],
    styles: [
      {
        label: 'Deep Calm',
        fields: {
          speed: 'Slow with long pauses',
          volume: 'Soft',
          emotion: 'Calm, soothing',
          tone: 'Gentle, relaxing, supportive',
          personality: 'Caring, patient, grounded',
        },
      },
      {
        label: 'Guided Visualization',
        fields: {
          speed: 'Slow-medium with imagery pauses',
          volume: 'Soft to medium',
          emotion: 'Reassuring, comforting',
          tone: 'Warm, descriptive, soothing',
          personality: 'Empathetic, patient, safe',
        },
      },
      {
        label: 'Confident Wellness',
        fields: {
          speed: 'Medium with clear pauses',
          volume: 'Medium',
          emotion: 'Calm, confident',
          tone: 'Reassuring, clear, professional',
          personality: 'Supportive, confident, composed',
        },
      },
    ],
  },
]

const GENERATED = []
for (const scenario of SCENARIOS) {
  const slug = slugify(scenario.category)
  let idx = 1
  for (const v of scenario.voices) {
    for (const s of scenario.styles) {
      const id = `${slug}-${String(idx).padStart(3, '0')}`
      const name = `${scenario.category} — ${v.label} / ${s.label}`
      GENERATED.push(
        preset({
          id,
          category: scenario.category,
          name,
          fields: {
            ...v.fields,
            ...s.fields,
          },
        })
      )
      idx += 1
    }
  }
}

// ~108 generated prompts (12 categories * 3 voices * 3 styles)
export const PROMPT_LIBRARY = GENERATED

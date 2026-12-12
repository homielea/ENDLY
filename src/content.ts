// All guided content in Endly is prepared in advance. Nothing here is generated
// live, and nothing here is legal, medical, or financial advice.

import type { Lang } from './i18n';
import { PATHS_ES, NOTE_FIELDS_ES, WISH_FIELDS_ES, PREP_CATEGORIES_ES, PREP_FIELDS_ES } from './content-es';

export type PathId = 'family' | 'legacy' | 'succession';

export interface Step {
  id: string;
  title: string;
  /** The one main question shown for this step. */
  question: string;
  /** A practical sentence someone could actually say out loud. */
  starter: string;
  /** Optional gentle prompts. Never required. */
  consider: string[];
  /** Optional caution shown under the question. */
  note?: string;
}

export interface GuidedPath {
  id: PathId;
  title: string;
  forWhom: string;
  description: string;
  steps: Step[];
}

const PATHS_EN: GuidedPath[] = [
  {
    id: 'family',
    title: 'Family conversations',
    forWhom: 'For adult children and parents',
    description:
      'Prepare for a conversation with a parent or relative about getting older, care, and the future.',
    steps: [
      {
        id: 'prepare',
        title: 'Prepare the conversation',
        question:
          'What do you hope this conversation could make easier, for them and for you?',
        starter:
          '“I’ve been thinking about the future, and I’d like to understand what matters to you. Could we talk about it a little? We don’t need to decide anything today.”',
        consider: [
          'When and where might they feel most at ease?',
          'Who else should be part of this, now or later?',
          'What will you do if they say they aren’t ready? That is a real answer, and it can change.',
        ],
      },
      {
        id: 'values',
        title: 'Explore values',
        question:
          'What does a good life look like to them now, and what would they want to protect as things change?',
        starter:
          '“When you think about the years ahead, what would you most want to stay the same?”',
        consider: [
          'Independence, staying at home, closeness to family, faith, routines, pets, a garden.',
          'What have they said in the past about how other people were cared for?',
          'Where might your values and theirs be different?',
        ],
      },
      {
        id: 'feelings',
        title: 'Discuss difficult feelings',
        question:
          'What feelings might come up, for them, for you, or for others in the family, and how could you make room for them?',
        starter:
          '“This isn’t easy to talk about, and it’s fine if it feels uncomfortable. We can stop whenever you like.”',
        consider: [
          'Fear, grief, guilt, relief, old family tensions. All of these are normal.',
          'What helps when a conversation gets heavy? A pause, a walk, a cup of tea, another day?',
          'Is there anything that should not be said in front of everyone?',
        ],
      },
      {
        id: 'next-steps',
        title: 'Record next steps',
        question: 'What, if anything, would be a small and kind next step?',
        starter:
          '“Would it help if we came back to this in a few weeks? Is there one thing you’d like me to find out about?”',
        consider: [
          'A next step can simply be “talk again later”.',
          'Who will do what? Does everyone involved actually agree, or is it still one person’s idea?',
          'What can stay undecided for now?',
        ],
      },
    ],
  },
  {
    id: 'legacy',
    title: 'Life, legacy, and goodbyes',
    forWhom: 'For anyone documenting their own wishes',
    description:
      'Reflect on what has mattered in your life, how you would like to be cared for, and what you want to leave behind.',
    steps: [
      {
        id: 'what-matters',
        title: 'Explore what matters in life',
        question: 'Looking back and looking ahead, what has given your life meaning?',
        starter: '“One thing I’d like you to know about my life is…”',
        consider: [
          'People, places, work, beliefs, small daily pleasures.',
          'Moments you are proud of, or grateful for.',
          'What you would still like to do, see, or say.',
        ],
      },
      {
        id: 'support-care',
        title: 'Discuss support and care questions',
        question:
          'If you needed more care one day, what would help you feel safe, respected, and like yourself?',
        starter: '“If I ever need more help, here is what would matter most to me…”',
        consider: [
          'Where you would like to be, if there is a choice.',
          'Who you would want to speak for you if you could not speak for yourself.',
          'Things that would comfort you, and things you would rather avoid.',
        ],
        note:
          'These are notes for conversation. Formal care or health directives are separate documents. A qualified professional where you live can explain what applies to you.',
      },
      {
        id: 'remembrance',
        title: 'Record funeral and remembrance wishes',
        question: 'How would you like to be remembered, and how would you like people to say goodbye?',
        starter: '“When the time comes, it would comfort me to know that…”',
        consider: [
          'Music, readings, a place that means something, flowers or none.',
          'A quiet gathering, a celebration, or something else entirely.',
          'It is completely fine to write “I’d like my family to decide.”',
        ],
      },
      {
        id: 'legacy-notes',
        title: 'Write personal legacy notes',
        question: 'What would you like the people you love to know, keep, or carry forward?',
        starter: '“Something I’ve never quite said out loud is…”',
        consider: [
          'Stories, recipes, lessons, a thank-you, an apology, forgiveness.',
          'Objects with a story behind them, and who might treasure them.',
          'Endly never sends these notes to anyone. You decide if, when, and how to share them.',
        ],
      },
    ],
  },
  {
    id: 'succession',
    title: 'Family-business succession',
    forWhom: 'For families who own a business together',
    description:
      'Talk through what the business means to each generation and how responsibility might pass on gradually.',
    steps: [
      {
        id: 'generations',
        title: 'Hear each generation',
        question:
          'What does the business mean to each generation, and what does each person hope for?',
        starter:
          '“Before we talk about plans, I’d like to hear what this business means to you, and what you’d want for it.”',
        consider: [
          'Pride, identity, security, worry, freedom.',
          'Does anyone in the next generation feel obliged rather than willing?',
          'Whose voice is usually missing from these conversations?',
        ],
      },
      {
        id: 'roles',
        title: 'Distinguish family, management, and ownership roles',
        question:
          'Who is family, who manages the business, and who owns it? Where do these roles overlap or get confused?',
        starter:
          '“Could we look at three separate questions: who is family, who runs the business day to day, and who owns it?”',
        consider: [
          'Being family does not automatically mean managing.',
          'Owning a share does not have to mean working in the business.',
          'Where do non-family managers or partners fit?',
        ],
      },
      {
        id: 'fairness',
        title: 'Explore fairness',
        question: 'What would feel fair to each person, and is “fair” the same as “equal” here?',
        starter:
          '“I want everyone to feel treated fairly, even if that doesn’t mean everything is the same. What would fair look like to you?”',
        consider: [
          'Family members who do not work in the business.',
          'Past contributions, sacrifices, or promises people remember.',
          'What would make someone feel overlooked?',
        ],
      },
      {
        id: 'handover',
        title: 'Plan a gradual handover',
        question: 'What could a gradual handover look like, one step at a time?',
        starter:
          '“What if we didn’t decide everything at once, and instead tried one small handover and looked at how it went together?”',
        consider: [
          'Which responsibilities could pass on first?',
          'A rough timeline is an intention, not a promise.',
          'Which advisers should be involved before anything formal happens?',
        ],
        note:
          'Ownership and handover usually involve legal, tax, and financial questions. Talk to qualified advisers before acting.',
      },
    ],
  },
];

const NOTE_FIELDS_EN = [
  {
    key: 'reflection',
    label: 'My own reflections',
    hint: 'Your private thoughts. Nobody else has agreed to these.',
  },
  {
    key: 'agreed',
    label: 'What we agreed together',
    hint: 'Only write things everyone involved actually agreed to. Leaving this empty is fine.',
  },
  {
    key: 'unresolved',
    label: 'Still open, to revisit',
    hint: 'Questions without an answer yet. That is normal.',
  },
] as const;

export type NoteKey = (typeof NOTE_FIELDS_EN)[number]['key'];

const WISH_FIELDS_EN = [
  {
    key: 'mattersMost',
    label: 'What matters most to me',
    hint: 'Values, comforts, and the things that make you feel like yourself.',
  },
  {
    key: 'people',
    label: 'People I want involved',
    hint: 'Who you would like to be part of decisions or conversations, and in what way.',
  },
  {
    key: 'funeral',
    label: 'Funeral and remembrance preferences',
    hint: 'Music, readings, places, tone. “I’d like my family to decide” is a fine answer.',
  },
  {
    key: 'lovedOnes',
    label: 'Notes for people I love',
    hint: 'Messages, stories, or thanks. Endly never sends these anywhere.',
  },
  {
    key: 'revisit',
    label: 'Questions to revisit',
    hint: 'Things you are unsure about or want to think over again later.',
  },
] as const;

export type WishKey = (typeof WISH_FIELDS_EN)[number]['key'];

const PREP_CATEGORIES_EN = [
  { key: 'will', label: 'Will', hint: 'Where a will is kept, and who has a copy.' },
  {
    key: 'careDirective',
    label: 'Care and health directives',
    hint: 'Where any care or health wishes documents are kept.',
  },
  {
    key: 'property',
    label: 'Property, accounts, and insurance',
    hint: 'Which institutions to contact and where paperwork is filed. No account numbers.',
  },
  {
    key: 'advisers',
    label: 'Key advisers',
    hint: 'For example a lawyer, notary, accountant, financial adviser, or doctor.',
  },
  {
    key: 'business',
    label: 'Business succession',
    hint: 'Shareholder agreements, succession plans, and who holds them.',
  },
] as const;

export type PrepKey = (typeof PREP_CATEGORIES_EN)[number]['key'];

const PREP_FIELDS_EN = [
  { key: 'location', label: 'Where it is kept' },
  { key: 'contact', label: 'Who knows about it or can help' },
  { key: 'notes', label: 'Other notes' },
] as const;

export type PrepField = (typeof PREP_FIELDS_EN)[number]['key'];

// ---------------------------------------------------------------------------
// Care-wishes flow ("Talking about care" / "Hablar de los cuidados"). One flow,
// two starting points. Prepared text only; nothing here is advice.
// ---------------------------------------------------------------------------

export type CareStart = 'self' | 'other';

export interface CareStartContent {
  id: CareStart;
  /** What the person taps to begin. */
  choice: string;
  /** Short explanation under the choice. */
  forWhom: string;
  /** A sentence someone could actually say out loud to open the conversation. */
  opening: string;
  /** The one main question for this starting point. */
  question: string;
  /** Optional gentle prompts. */
  consider: string[];
}

export type RevisitKey = 'weeks' | 'months' | 'whenReady';

export interface CareFlow {
  title: string;
  intro: string;
  starts: CareStartContent[];
  /** Shown on the large-print card for every starting point. */
  cardReminders: string[];
  reflectionLabel: string;
  reflectionHint: string;
  next: { heading: string; actionLabel: string; actionHint: string; whoLabel: string; whoHint: string; whenLabel: string };
  revisit: { key: RevisitKey; label: string }[];
}

const CARE_FLOW_EN: CareFlow = {
  title: 'Talking about care',
  intro:
    'A short path to prepare a conversation about how you would like to be cared for, or how someone else would. One question at a time. You can stop whenever you like.',
  starts: [
    {
      id: 'self',
      choice: 'I want to talk about my wishes',
      forWhom: 'To tell your family what matters to you if you ever need more help.',
      opening:
        'I’ve been thinking about how I’d like to be cared for if I ever need it. Can I tell you what I have in mind? We don’t need to decide anything today.',
      question: 'If one day you needed more help in daily life, what would matter most to you?',
      consider: [
        'Where you would like to live, and with whom.',
        'What helps you feel like yourself: routines, hobbies, people.',
        'What worries you, and what you would rather say out loud.',
      ],
    },
    {
      id: 'other',
      choice: 'I want to start a conversation with someone',
      forWhom: 'To prepare how to raise the subject with a parent or someone close to you.',
      opening:
        'There’s something I’d like to talk with you about when it suits you. It’s about how you’d like to be cared for if you ever need it. If now isn’t a good time, we can leave it for another day.',
      question: 'What would you like to understand better about what matters to them?',
      consider: [
        'A calm time and place to bring it up.',
        'How to respond if they say “not now”: that is a valid answer too.',
        'Listening first, without trying to solve everything in one talk.',
      ],
    },
  ],
  cardReminders: [
    'We can stop whenever we like.',
    'We don’t need to decide anything today.',
    'Changing your mind is fine.',
  ],
  reflectionLabel: 'My own reflections',
  reflectionHint: 'Just for you. For example (made up): “I’d like to keep going to the allotment on Sundays.”',
  next: {
    heading: 'A possible next step',
    actionLabel: 'What',
    actionHint: 'Made-up example: “Ask Aunt Carmen if she’d like to meet for a coffee to talk about it.”',
    whoLabel: 'Who',
    whoHint: 'Made-up example: “Me”, or “Lucía”.',
    whenLabel: 'When to look at it again',
  },
  revisit: [
    { key: 'weeks', label: 'In a few weeks' },
    { key: 'months', label: 'In a few months' },
    { key: 'whenReady', label: 'When the moment comes' },
  ],
};

const CARE_FLOW_ES: CareFlow = {
  title: 'Hablar de los cuidados',
  intro:
    'Un recorrido corto, en español, para preparar una conversación sobre cómo te gustaría que te cuidaran, o sobre cómo le gustaría a otra persona. Una pregunta cada vez. Puedes parar cuando quieras.',
  starts: [
    {
      id: 'self',
      choice: 'Quiero hablar de mis deseos',
      forWhom: 'Para contar a tu familia lo que es importante para ti si algún día necesitas más ayuda.',
      opening:
        'He estado pensando en cómo me gustaría que me cuidaran si algún día lo necesito. ¿Puedo contaros lo que tengo en mente? No hace falta decidir nada hoy.',
      question: 'Si un día necesitaras más ayuda en tu día a día, ¿qué sería lo más importante para ti?',
      consider: [
        'Dónde te gustaría vivir y con quién.',
        'Qué te ayuda a sentirte tú mismo o tú misma: rutinas, aficiones, personas.',
        'Qué te preocupa y prefieres decir en voz alta.',
      ],
    },
    {
      id: 'other',
      choice: 'Quiero iniciar una conversación con alguien',
      forWhom: 'Para preparar cómo abrir el tema con un padre, una madre u otra persona cercana.',
      opening:
        'Hay algo de lo que me gustaría hablar contigo cuando te venga bien. Es sobre cómo te gustaría que te cuidáramos si algún día lo necesitas. Si ahora no es buen momento, lo dejamos para otro día.',
      question: '¿Qué te gustaría entender mejor sobre lo que es importante para esa persona?',
      consider: [
        'Un momento y un lugar tranquilos para sacar el tema.',
        'Cómo responder si dice «ahora no»: también es una respuesta válida.',
        'Escuchar primero, sin intentar resolverlo todo en una sola charla.',
      ],
    },
  ],
  /** Shown on the large-print card for every starting point. */
  cardReminders: [
    'Podemos parar cuando queramos.',
    'No hace falta decidir nada hoy.',
    'Cambiar de opinión está bien.',
  ],
  reflectionLabel: 'Mis propias reflexiones',
  reflectionHint: 'Solo para ti. Por ejemplo (ficticio): «Me gustaría seguir yendo al huerto los domingos».',
  next: {
    heading: 'Un posible siguiente paso',
    actionLabel: 'Qué',
    actionHint: 'Ejemplo ficticio: «Preguntar a la tía Carmen si quiere tomar un café para hablarlo».',
    whoLabel: 'Quién',
    whoHint: 'Ejemplo ficticio: «Yo», o «Lucía».',
    whenLabel: 'Cuándo volver a mirarlo',
  },
  revisit: [
    { key: 'weeks', label: 'En unas semanas' },
    { key: 'months', label: 'En unos meses' },
    { key: 'whenReady', label: 'Cuando surja el momento' },
  ],
};


// ---------------------------------------------------------------------------
// Language. The exports below are live bindings: after setContentLang() every
// module that imported them sees the content in the new language. Ids and keys
// are identical in both languages, so saved notes never depend on the language.
// ---------------------------------------------------------------------------

export interface Field<K extends string> {
  key: K;
  label: string;
  hint: string;
}

export interface Content {
  paths: GuidedPath[];
  noteFields: readonly Field<NoteKey>[];
  wishFields: readonly Field<WishKey>[];
  prepCategories: readonly Field<PrepKey>[];
  prepFields: readonly { key: PrepField; label: string }[];
  care: CareFlow;
}

export const CONTENT: Record<Lang, Content> = {
  en: {
    paths: PATHS_EN,
    noteFields: NOTE_FIELDS_EN,
    wishFields: WISH_FIELDS_EN,
    prepCategories: PREP_CATEGORIES_EN,
    prepFields: PREP_FIELDS_EN,
    care: CARE_FLOW_EN,
  },
  es: {
    paths: PATHS_ES,
    noteFields: NOTE_FIELDS_ES,
    wishFields: WISH_FIELDS_ES,
    prepCategories: PREP_CATEGORIES_ES,
    prepFields: PREP_FIELDS_ES,
    care: CARE_FLOW_ES,
  },
};

export let PATHS: GuidedPath[] = PATHS_EN;
export let NOTE_FIELDS: readonly Field<NoteKey>[] = NOTE_FIELDS_EN;
export let WISH_FIELDS: readonly Field<WishKey>[] = WISH_FIELDS_EN;
export let PREP_CATEGORIES: readonly Field<PrepKey>[] = PREP_CATEGORIES_EN;
export let PREP_FIELDS: readonly { key: PrepField; label: string }[] = PREP_FIELDS_EN;
export let CARE_FLOW: CareFlow = CARE_FLOW_EN;

export function setContentLang(lang: Lang): void {
  const c = CONTENT[lang];
  PATHS = c.paths;
  NOTE_FIELDS = c.noteFields;
  WISH_FIELDS = c.wishFields;
  PREP_CATEGORIES = c.prepCategories;
  PREP_FIELDS = c.prepFields;
  CARE_FLOW = c.care;
}

export function getPath(id: string): GuidedPath | undefined {
  return PATHS.find((p) => p.id === id);
}

export function getCareStart(id: CareStart): CareStartContent {
  return CARE_FLOW.starts.find((s) => s.id === id)!;
}

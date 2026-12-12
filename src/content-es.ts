// Spanish (Spain) version of every prepared question and field in Endly.
// Same ids and keys as the English content, so notes are shared across languages.
// Informal "tú", gender-neutral where it reads naturally. Nothing here is advice.

import type { GuidedPath, Field, NoteKey, WishKey, PrepKey, PrepField } from './content';

export const PATHS_ES: GuidedPath[] = [
  {
    id: 'family',
    title: 'Conversaciones en familia',
    forWhom: 'Para hijos adultos y sus padres',
    description:
      'Prepara una conversación con tu padre, tu madre u otro familiar sobre hacerse mayor, los cuidados y el futuro.',
    steps: [
      {
        id: 'prepare',
        title: 'Preparar la conversación',
        question: '¿Qué esperas que esta conversación pueda hacer más fácil, para esa persona y para ti?',
        starter:
          '«He estado pensando en el futuro y me gustaría entender qué es importante para ti. ¿Podemos hablarlo un poco? No hace falta decidir nada hoy.»',
        consider: [
          '¿Cuándo y dónde se sentiría más a gusto?',
          '¿Quién más debería participar, ahora o más adelante?',
          '¿Qué harás si te dice que todavía no quiere hablarlo? Es una respuesta real, y puede cambiar.',
        ],
      },
      {
        id: 'values',
        title: 'Explorar los valores',
        question:
          '¿Cómo es para esa persona una buena vida ahora, y qué querría proteger cuando las cosas cambien?',
        starter: '«Cuando piensas en los años que vienen, ¿qué es lo que más te gustaría que siguiera igual?»',
        consider: [
          'La independencia, quedarse en casa, tener cerca a la familia, la fe, las rutinas, los animales, un huerto.',
          '¿Qué ha dicho en el pasado sobre cómo cuidaron a otras personas?',
          '¿En qué podrían ser distintos sus valores y los tuyos?',
        ],
      },
      {
        id: 'feelings',
        title: 'Hablar de los sentimientos difíciles',
        question:
          '¿Qué sentimientos podrían aparecer, en esa persona, en ti o en otros miembros de la familia, y cómo podríais dejarles espacio?',
        starter: '«No es fácil hablar de esto, y es normal que resulte incómodo. Podemos parar cuando quieras.»',
        consider: [
          'Miedo, pena, culpa, alivio, viejas tensiones familiares. Todo esto es normal.',
          '¿Qué ayuda cuando la conversación se pone pesada? Una pausa, un paseo, un café, otro día.',
          '¿Hay algo que es mejor no decir delante de todos?',
        ],
      },
      {
        id: 'next-steps',
        title: 'Anotar los siguientes pasos',
        question: '¿Cuál sería, si lo hay, un siguiente paso pequeño y amable?',
        starter:
          '«¿Te ayudaría que volviéramos a hablarlo dentro de unas semanas? ¿Hay algo que quieras que averigüe?»',
        consider: [
          'Un siguiente paso puede ser simplemente «volver a hablarlo más adelante».',
          '¿Quién hará qué? ¿Están todos de acuerdo de verdad, o sigue siendo la idea de una sola persona?',
          '¿Qué puede quedar sin decidir por ahora?',
        ],
      },
    ],
  },
  {
    id: 'legacy',
    title: 'Vida, legado y despedidas',
    forWhom: 'Para quien quiera dejar por escrito sus propios deseos',
    description:
      'Reflexiona sobre lo que ha importado en tu vida, cómo te gustaría que te cuidaran y qué quieres dejar.',
    steps: [
      {
        id: 'what-matters',
        title: 'Explorar lo que importa en la vida',
        question: 'Mirando atrás y mirando adelante, ¿qué ha dado sentido a tu vida?',
        starter: '«Algo que me gustaría que supieras de mi vida es…»',
        consider: [
          'Personas, lugares, el trabajo, las creencias, los pequeños placeres de cada día.',
          'Momentos que te llenan de orgullo o de gratitud.',
          'Lo que todavía te gustaría hacer, ver o decir.',
        ],
      },
      {
        id: 'support-care',
        title: 'Hablar de apoyos y cuidados',
        question:
          'Si un día necesitaras más cuidados, ¿qué te ayudaría a sentirte a salvo, con dignidad y siendo tú?',
        starter: '«Si algún día necesito más ayuda, esto es lo que más me importaría…»',
        consider: [
          'Dónde te gustaría estar, si se puede elegir.',
          'Quién te gustaría que hablara por ti si tú no pudieras hacerlo.',
          'Lo que te reconfortaría y lo que preferirías evitar.',
        ],
        note:
          'Son notas para conversar. Los documentos formales sobre cuidados o salud son documentos aparte. Un profesional cualificado de donde vives puede explicarte qué se aplica en tu caso.',
      },
      {
        id: 'remembrance',
        title: 'Anotar tus deseos para el funeral y el recuerdo',
        question: '¿Cómo te gustaría que te recordaran, y cómo te gustaría que la gente se despidiera?',
        starter: '«Cuando llegue el momento, me tranquilizaría saber que…»',
        consider: [
          'Música, lecturas, un lugar con significado, flores o ninguna.',
          'Una reunión tranquila, una celebración o algo completamente distinto.',
          'Está totalmente bien escribir «Prefiero que decida mi familia».',
        ],
      },
      {
        id: 'legacy-notes',
        title: 'Escribir notas personales de legado',
        question: '¿Qué te gustaría que las personas que quieres supieran, conservaran o continuaran?',
        starter: '«Algo que nunca he llegado a decir en voz alta es…»',
        consider: [
          'Historias, recetas, lecciones, un agradecimiento, una disculpa, un perdón.',
          'Objetos con una historia detrás, y quién podría apreciarlos.',
          'Endly nunca envía estas notas a nadie. Tú decides si las compartes, cuándo y cómo.',
        ],
      },
    ],
  },
  {
    id: 'succession',
    title: 'Relevo en la empresa familiar',
    forWhom: 'Para familias que comparten un negocio',
    description:
      'Hablad de lo que significa el negocio para cada generación y de cómo podría pasar la responsabilidad poco a poco.',
    steps: [
      {
        id: 'generations',
        title: 'Escuchar a cada generación',
        question: '¿Qué significa el negocio para cada generación y qué espera cada persona?',
        starter:
          '«Antes de hablar de planes, me gustaría escuchar qué significa este negocio para ti y qué querrías para él.»',
        consider: [
          'Orgullo, identidad, seguridad, preocupación, libertad.',
          '¿Alguien de la siguiente generación siente que debe hacerlo, más que querer hacerlo?',
          '¿Qué voz suele faltar en estas conversaciones?',
        ],
      },
      {
        id: 'roles',
        title: 'Distinguir familia, dirección y propiedad',
        question:
          '¿Quién es familia, quién dirige el negocio y quién es su propietario? ¿Dónde se mezclan o se confunden estos papeles?',
        starter:
          '«¿Podríamos ver tres preguntas por separado: quién es familia, quién lleva el negocio en el día a día y quién es su dueño?»',
        consider: [
          'Ser de la familia no significa automáticamente dirigir.',
          'Tener una participación no obliga a trabajar en el negocio.',
          '¿Dónde encajan los directivos o socios que no son de la familia?',
        ],
      },
      {
        id: 'fairness',
        title: 'Explorar qué es justo',
        question: '¿Qué le parecería justo a cada persona? ¿Y aquí «justo» es lo mismo que «igual»?',
        starter:
          '«Quiero que todos se sientan tratados con justicia, aunque eso no signifique que todo sea igual. ¿Qué sería justo para ti?»',
        consider: [
          'Los familiares que no trabajan en el negocio.',
          'Aportaciones, sacrificios o promesas del pasado que la gente recuerda.',
          '¿Qué haría que alguien se sintiera dejado de lado?',
        ],
      },
      {
        id: 'handover',
        title: 'Planificar un relevo gradual',
        question: '¿Cómo podría ser un relevo gradual, paso a paso?',
        starter:
          '«¿Y si no lo decidimos todo de golpe, probamos un pequeño traspaso y vemos juntos cómo ha ido?»',
        consider: [
          '¿Qué responsabilidades podrían pasar primero?',
          'Un calendario aproximado es una intención, no una promesa.',
          '¿Qué asesores deberían participar antes de formalizar nada?',
        ],
        note:
          'La propiedad y el relevo suelen implicar cuestiones legales, fiscales y económicas. Habla con asesores cualificados antes de actuar.',
      },
    ],
  },
];

export const NOTE_FIELDS_ES: readonly Field<NoteKey>[] = [
  {
    key: 'reflection',
    label: 'Mis propias reflexiones',
    hint: 'Tus pensamientos privados. Nadie más ha dado su acuerdo a esto.',
  },
  {
    key: 'agreed',
    label: 'Lo que acordamos juntos',
    hint: 'Escribe solo lo que todas las personas implicadas hayan acordado de verdad. Dejarlo vacío está bien.',
  },
  {
    key: 'unresolved',
    label: 'Pendiente, para retomar',
    hint: 'Preguntas que aún no tienen respuesta. Es normal.',
  },
];

export const WISH_FIELDS_ES: readonly Field<WishKey>[] = [
  {
    key: 'mattersMost',
    label: 'Lo que más me importa',
    hint: 'Valores, lo que te reconforta y lo que te hace sentir tú.',
  },
  {
    key: 'people',
    label: 'Personas que quiero que participen',
    hint: 'A quién te gustaría incluir en las decisiones o conversaciones, y de qué manera.',
  },
  {
    key: 'funeral',
    label: 'Preferencias para el funeral y el recuerdo',
    hint: 'Música, lecturas, lugares, el tono. «Prefiero que decida mi familia» es una buena respuesta.',
  },
  {
    key: 'lovedOnes',
    label: 'Notas para las personas que quiero',
    hint: 'Mensajes, historias o agradecimientos. Endly nunca los envía a ningún sitio.',
  },
  {
    key: 'revisit',
    label: 'Preguntas para retomar',
    hint: 'Cosas que aún no tienes claras o que quieres volver a pensar más adelante.',
  },
];

export const PREP_CATEGORIES_ES: readonly Field<PrepKey>[] = [
  { key: 'will', label: 'Testamento', hint: 'Dónde se guarda el testamento y quién tiene una copia.' },
  {
    key: 'careDirective',
    label: 'Instrucciones sobre cuidados y salud',
    hint: 'Dónde se guardan los documentos con deseos sobre cuidados o salud, si los hay.',
  },
  {
    key: 'property',
    label: 'Propiedades, cuentas y seguros',
    hint: 'A qué entidades contactar y dónde está el papeleo. Sin números de cuenta.',
  },
  {
    key: 'advisers',
    label: 'Asesores clave',
    hint: 'Por ejemplo, un abogado, notario, gestor, asesor financiero o médico.',
  },
  {
    key: 'business',
    label: 'Relevo en la empresa',
    hint: 'Pactos de socios, planes de relevo y quién los guarda.',
  },
];

export const PREP_FIELDS_ES: readonly { key: PrepField; label: string }[] = [
  { key: 'location', label: 'Dónde se guarda' },
  { key: 'contact', label: 'Quién lo sabe o puede ayudar' },
  { key: 'notes', label: 'Otras notas' },
];

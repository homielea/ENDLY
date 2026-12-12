// Interface text in English and Spanish (Spain). Prepared content lives in
// content.ts / content-es.ts. `T` and `lang` are live bindings: after setLang()
// every module that imported them sees the new language.

import { setContentLang } from './content';

export type Lang = 'en' | 'es';
export const LANGS: Lang[] = ['en', 'es'];

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const EN = {
  locale: 'en-GB',
  // Save status
  saving: 'Saving…',
  savedAt: (time: string) => `Saved on this device at ${time}.`,
  saved: 'Saved on this device.',
  saveFailed: 'Not saved. This browser is not letting Endly store notes. Copy anything important somewhere safe.',
  saveIdle: 'Your notes save automatically on this device as you type.',
  // Shell
  largerText: 'Larger text',
  /** The switch is written in the language it switches to. */
  langSwitch: { label: 'Español', aria: 'Ver Endly en español', lang: 'es' as Lang },
  nav: { home: 'Home', wishes: 'My wishes', preparation: 'Preparation', summary: 'Summary', data: 'Your data' },
  navAria: 'Main',
  skip: 'Skip to content',
  bannerStrong: 'Prototype. ',
  banner: 'Please use sample information, not real personal details. Notes stay in this browser only.',
  footer:
    'Endly offers prepared questions, not a live counsellor or AI. It does not give legal, medical, or financial advice, and notes here do not create a valid will or care directive.',
  footerNothingSent: 'Nothing is sent anywhere. ',
  footerLink: 'Where your notes are stored',
  noScript: 'Endly needs JavaScript to run. Your notes would be stored only in this browser.',
  storageUnavailableStrong: 'This browser is not letting Endly save. ',
  storageUnavailable:
    'You can still read and write, but your notes will be lost when you close this page. Private browsing or strict privacy settings can cause this.',
  storageCorruptStrong: 'Endly could not read the notes saved earlier, so it started fresh. ',
  storageCorrupt:
    'The unreadable copy was set aside in this browser, not deleted. It is removed if you choose “Delete all notes” on the Your data page.',
  cancel: 'Cancel',
  quote: (s: string) => `“${s}”`,
  // Home
  notStartedYet: 'Not started yet.',
  pausedAt: (step: number, title: string) => `Paused at step ${step}: ${title}.`,
  wasOn: (step: number, title: string) => `You were on step ${step}: ${title}.`,
  notesOn: (count: number, total: number) => ` Notes on ${count} of ${total} steps.`,
  stepsInPath: 'Steps in this path',
  resume: 'Resume',
  begin: 'Begin',
  homeTitle: 'Hard conversations, gently prepared',
  homeLede:
    'Endly offers prepared questions to help families talk about getting older, care, wishes, and handing things on. Take one question at a time. Pause whenever you need to. You can always change your mind.',
  choosePath: 'Choose a path',
  careHeading: 'A short conversation about care',
  careCardResume:
    'Carry on where you left off. Two starting points, a large-print card, and an optional next step.',
  careCardNew: 'Two starting points, a large-print card, and an optional next step.',
  ownNotes: 'Your own notes',
  wishesCard: 'What matters to you, who to involve, remembrance, and notes for loved ones.',
  prepCardTitle: 'Preparation notes',
  prepCard: 'Where important papers are kept and who to ask. No uploads, no account numbers.',
  summaryCardTitle: 'Summary and export',
  summaryCard: 'Read everything you have written in one place and copy it out.',
  gentle: 'It is fine if someone is not ready to talk. Saying “not now” is an answer too, and it can change. There is no deadline here.',
  // Guided path
  allPaths: '← All paths',
  pathSteps: (title: string) => `${title} steps`,
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
  skippedEarlier: 'You skipped this step earlier. You can write here any time.',
  theQuestion: 'The question',
  wayToBegin: 'A way to begin',
  alsoThink: 'If it helps, you might also think about',
  notesForStep: 'Your notes for this step',
  back: 'Back',
  skipForNow: 'Skip for now',
  finishForNow: 'Finish for now',
  nextStep: 'Next step',
  pause: 'Pause and come back later',
  pathFine: 'Moving to the next step only moves you along. It does not mean anything is decided, or that your family agrees.',
  endSettled: (title: string) =>
    `You have reached the end of “${title}”. Nothing has to be settled. You can return to any step whenever you like.`,
  endSkipped: (title: string) => `You have reached the end of “${title}”. Skipped steps stay open for whenever you want them.`,
  paused: 'Paused. Your notes are saved on this device. Resume whenever you are ready, or not at all.',
  resetPath: {
    button: 'Start this path over…',
    title: (title: string) => `Start “${title}” over?`,
    body: 'This clears the notes you wrote in all four steps of this path and takes you back to step 1. Your other paths, wishes, and preparation notes stay as they are.',
    confirm: 'Yes, clear this path',
    done: (title: string) => `“${title}” has been cleared. You are back at step 1.`,
  },
  status: { notes: 'Has notes', skipped: 'Skipped for now', empty: 'Not started' },
  // Care flow
  careHome: '← Home',
  careStartTitle: 'Where would you like to start?',
  careCaution:
    'Prototype: please use sample information, not real details. Notes stay in this browser only and are not a legal or medical document.',
  careStartsAria: 'Starting points',
  careCardTitle: 'Conversation card',
  careCardLede: 'To read aloud or keep to hand. The card only carries the prepared text, never your notes.',
  careCardNoPrint: 'Printing is not available in this view. You can show the card on screen just as it is.',
  careCardAria: 'Large-print card',
  careCardOpening: 'To begin',
  careCardQuestion: 'A question',
  printCard: 'Print card',
  viewCard: 'View large-print card',
  careStep1: 'Step 1 of 2',
  careNotesAria: 'Your notes',
  changeStart: 'Change starting point',
  continue: 'Continue',
  careTalkFine: 'Writing here is optional. You can stop whenever you like; your notes are saved on this device.',
  notChosen: 'Not chosen',
  careStep2: 'Step 2 of 2 · optional',
  careNextLede: 'If you like, note down one small thing for later. You can also skip this: you don’t need a plan.',
  careWhenHint: 'No deadlines. It is only a reminder for you, and Endly does not send notifications.',
  skipThisStep: 'Skip this step',
  saveFinish: 'Save and finish',
  careNextFine:
    'Noting a next step does not mean the family agrees. It is saved only in this browser and is not sent to anyone.',
  enoughTitle: 'That is enough for now',
  enoughLede: 'You have reached the end of this path. Nothing needs to be settled. Come back whenever you like, or not at all.',
  careNextSaved: 'Saved only in this browser. It does not mean anyone has said yes.',
  noNextStep: 'No next step for now, and that is fine.',
  changeNext: 'Change the next step',
  addNext: 'Note a next step',
  backToQuestion: 'Back to the question',
  careReset: {
    button: 'Start again…',
    title: (title: string) => `Start “${title}” again?`,
    body: 'This clears your reflections and the next step in this path. Your other notes stay as they are.',
    confirm: 'Yes, start again',
    done: 'This path has been cleared. Choose a starting point whenever you like.',
  },
  // Wishes
  wishesLede: 'Write in your own words. Change anything whenever your feelings change. Leaving a section empty is fine.',
  wishesCaution:
    'These notes are for you and the people you choose to share them with. They are not a legal will or a medical directive, and Endly never sends them to anyone.',
  clearWishes: {
    button: 'Clear all my wishes…',
    title: 'Clear everything on this page?',
    body: 'This empties all five wishes sections. Your conversation notes and preparation notes stay as they are.',
    confirm: 'Yes, clear my wishes',
    done: 'Your wishes have been cleared. You can write new ones whenever you like.',
  },
  // Preparation
  prepLede: 'Notes about where important papers are kept and who can help, so the people you trust know where to look.',
  prepNoticeStrong: 'These are preparation notes only. ',
  prepNotice:
    'Endly does not store documents and is not a secure vault. Do not write passwords, PINs, or account numbers here. Write where something is, not what it says.',
  clearPrep: {
    button: (label: string) => `Clear “${label}”…`,
    title: (label: string) => `Clear the “${label}” notes?`,
    body: 'This empties the three boxes in this section only. Everything else stays as it is.',
    confirm: 'Yes, clear this section',
    done: (label: string) => `The “${label}” notes have been cleared.`,
  },
  // Summary page
  summaryMdAria: 'Summary as Markdown text',
  showMd: 'Show the Markdown text',
  copied: 'Copied. Paste it into a document or an email to yourself.',
  copyBlocked: 'Copying was blocked here. The text is selected below; press Ctrl+C (or ⌘+C) to copy it.',
  downloaded: 'Downloaded a Markdown file.',
  copySummary: 'Copy summary',
  downloadMd: 'Download as Markdown',
  printSummary: 'Print summary',
  printableAria: 'Printable summary',
  prepared: (date: string) => `Prepared ${date}.`,
  summaryLede:
    'Everything you have written, in one place. Copy it into a document, email it to yourself, or share it only with the people you choose. You can also use this copy to restore your notes later, on the Your data page.',
  summaryEmpty: 'Nothing has been written yet. This summary fills in as you add notes.',
  summaryFramed:
    'In this view, downloading and printing are not available. Copy the summary, then paste it wherever you keep important notes.',
  downloadName: 'endly-summary',
  // Summary document (also the Markdown export)
  summaryHeading: 'Endly summary',
  exported: (date: string) => `Exported ${date}.`,
  disclaimer:
    'These are personal preparation notes from the Endly prototype. They are not a will, a care or health directive, or any other legal or medical document. A step marked as having notes does not mean anyone has agreed to anything.',
  guidedNote: 'Guided conversation notes.',
  stepHeading: (step: number, title: string) => `Step ${step}: ${title}`,
  stepMeta: (status: string, question: string) => `${status}. Question: ${question}`,
  careNote: 'Noting a step does not mean the family agrees.',
  careConversation: 'Conversation',
  careStartMeta: (choice: string, question: string) => `Starting point: ${choice}. Question: ${question}`,
  careNotStarted: 'Not started yet.',
  careSkipped: 'Skipped for now.',
  wishesNote: 'Wishes can change at any time. These notes are not legally binding.',
  wishesBlock: 'Wishes',
  prepNote: 'Notes about where things are kept. No documents are stored in Endly.',
  nothingWritten: 'Nothing written yet.',
  // Restore
  tooLarge: 'This file is too large to be an Endly summary.',
  notSummary: 'This does not look like an Endly summary. It should start with the line “# Endly summary” or “# Resumen de Endly”.',
  noNotes: 'This summary has no written notes in it, so there is nothing to restore.',
  foundNotes: (count: number) => `Found ${n(count, 'note', 'notes')} in this summary`,
  restoreReplace:
    'Restoring replaces the notes currently saved in this browser. If you want to keep them, copy them from the Summary page first.',
  restoreFresh: 'They will be saved in this browser. Your place in each path will start at the beginning.',
  restoreButton: 'Restore these notes',
  restoredNotSaved: (count: number) =>
    `Restored ${n(count, 'note', 'notes')} on screen, but this browser would not save them. Copy them somewhere safe before closing the page.`,
  restored: (count: number) =>
    `Restored ${n(count, 'note', 'notes')}. You can find them in each path, in My wishes, and in Preparation notes.`,
  checkSummary: 'Check this summary',
  pasteFirst: 'Paste a summary into the box first, or choose a summary file.',
  fileReadError: 'Endly could not read that file. Try copying its text into the box instead.',
  restoreHeading: 'Restore notes from a summary',
  restoreIntro:
    'Moving to another device or browser? On the old one, copy your summary from the Summary page. Then paste it here, or choose the file you saved. Endly shows what it found and asks before replacing anything.',
  chooseFile: 'Choose a saved summary file',
  pasteLabel: 'Or paste the summary text',
  pasteHint:
    'It starts with “# Endly summary” or “# Resumen de Endly”. Summaries in either language work. Your place in each path is not restored, only what you wrote.',
  // Your data
  deleteAll: 'Delete all Endly notes from this browser…',
  deleteTitle: 'Delete everything Endly saved in this browser?',
  deleteBody:
    'This removes your conversation notes, your place in each path, the care conversation and its next step, your wishes, and your preparation notes. It cannot be undone. If you want a copy, use the Summary page first.',
  deleteYes: 'Yes, delete everything',
  deleted: 'All Endly notes were deleted from this browser.',
  deleteNoStorage:
    'Endly could not reach this browser’s storage, so there was nothing saved to delete. Notes on screen have been cleared.',
  keepNotes: 'Cancel, keep my notes',
  whereStored: (key: string) =>
    `Your notes are stored only in this web browser, on this device, using its local storage (under the name “${key}”). They are not sent to a server, and nobody else can see them from another device.`,
  noStorage: 'This browser is not allowing Endly to store anything right now, so your notes exist only while this page is open.',
  dataTitle: 'Your data and privacy',
  whereHeading: 'Where your notes are stored',
  whereList: [
    'Anyone using this browser on this device could open Endly and read them.',
    'Clearing your browser data, or using a private window, can erase them.',
    'They do not move to your other devices. To keep a copy, use the Summary page.',
  ],
  whatHeading: 'What Endly is, and what it is not',
  whatList: [
    'Endly is an early prototype. Please use sample information.',
    'The questions are written in advance. Endly is not a counsellor, and no AI is reading or answering your notes.',
    'Nothing here is legal, medical, or financial advice. Notes do not create a valid will, power of attorney, or care directive. Rules differ by country, so ask a qualified professional where you live.',
    'Endly never sends messages, letters, or legacy notes to anyone.',
  ],
  languageNote: 'Your notes are the same in English and Spanish. Switching language never changes or deletes them.',
  deleteHeading: 'Delete your notes',
  deleteIntro: 'You can remove everything Endly has saved in this browser at any time.',
  // Page titles
  titleSummary: 'Summary',
  titleData: 'Your data',
};

export type UI = typeof EN;

const ES: UI = {
  locale: 'es-ES',
  saving: 'Guardando…',
  savedAt: (time) => `Guardado en este dispositivo a las ${time}.`,
  saved: 'Guardado en este dispositivo.',
  saveFailed:
    'No se ha guardado. Este navegador no deja que Endly guarde notas. Copia lo importante en un lugar seguro.',
  saveIdle: 'Tus notas se guardan solas en este dispositivo mientras escribes.',
  largerText: 'Letra grande',
  langSwitch: { label: 'English', aria: 'View Endly in English', lang: 'en' },
  nav: { home: 'Inicio', wishes: 'Mis deseos', preparation: 'Preparación', summary: 'Resumen', data: 'Tus datos' },
  navAria: 'Principal',
  skip: 'Saltar al contenido',
  bannerStrong: 'Prototipo. ',
  banner: 'Usa información de ejemplo, no datos personales reales. Las notas se quedan solo en este navegador.',
  footer:
    'Endly ofrece preguntas preparadas, no un orientador en directo ni una IA. No da asesoramiento legal, médico ni económico, y las notas de aquí no son un testamento ni un documento de instrucciones sobre cuidados válido.',
  footerNothingSent: 'No se envía nada a ningún sitio. ',
  footerLink: 'Dónde se guardan tus notas',
  noScript: 'Endly necesita JavaScript para funcionar. Tus notas se guardarían solo en este navegador.',
  storageUnavailableStrong: 'Este navegador no deja que Endly guarde. ',
  storageUnavailable:
    'Puedes leer y escribir, pero tus notas se perderán al cerrar esta página. La navegación privada o una configuración de privacidad estricta pueden causarlo.',
  storageCorruptStrong: 'Endly no ha podido leer las notas guardadas antes, así que ha empezado de cero. ',
  storageCorrupt:
    'La copia ilegible se ha apartado en este navegador, no se ha borrado. Se elimina si eliges «Borrar todas las notas» en la página Tus datos.',
  cancel: 'Cancelar',
  quote: (s) => `«${s}»`,
  notStartedYet: 'Todavía sin empezar.',
  pausedAt: (step, title) => `En pausa en el paso ${step}: ${title}.`,
  wasOn: (step, title) => `Estabas en el paso ${step}: ${title}.`,
  notesOn: (count, total) => ` Notas en ${count} de ${total} pasos.`,
  stepsInPath: 'Pasos de este recorrido',
  resume: 'Continuar',
  begin: 'Empezar',
  homeTitle: 'Conversaciones difíciles, preparadas con cuidado',
  homeLede:
    'Endly ofrece preguntas preparadas para ayudar a las familias a hablar de hacerse mayor, los cuidados, los deseos y el traspaso de lo que importa. Una pregunta cada vez. Haz una pausa cuando lo necesites. Siempre puedes cambiar de opinión.',
  choosePath: 'Elige un recorrido',
  careHeading: 'Una conversación corta sobre los cuidados',
  careCardResume:
    'Continúa donde lo dejaste. Dos puntos de partida, una tarjeta en letra grande y un siguiente paso opcional.',
  careCardNew: 'Dos puntos de partida, una tarjeta en letra grande y un siguiente paso opcional.',
  ownNotes: 'Tus propias notas',
  wishesCard: 'Lo que te importa, a quién incluir, cómo te gustaría que te recordaran y notas para tus seres queridos.',
  prepCardTitle: 'Notas de preparación',
  prepCard: 'Dónde se guardan los papeles importantes y a quién preguntar. Sin subir archivos, sin números de cuenta.',
  summaryCardTitle: 'Resumen y exportación',
  summaryCard: 'Lee todo lo que has escrito en un solo lugar y cópialo.',
  gentle: 'Está bien si alguien todavía no quiere hablar. Decir «ahora no» también es una respuesta, y puede cambiar. Aquí no hay fechas límite.',
  allPaths: '← Todos los recorridos',
  pathSteps: (title) => `Pasos de ${title}`,
  stepOf: (step, total) => `Paso ${step} de ${total}`,
  skippedEarlier: 'Antes te saltaste este paso. Puedes escribir aquí cuando quieras.',
  theQuestion: 'La pregunta',
  wayToBegin: 'Una forma de empezar',
  alsoThink: 'Si te ayuda, piensa también en',
  notesForStep: 'Tus notas para este paso',
  back: 'Atrás',
  skipForNow: 'Saltar por ahora',
  finishForNow: 'Terminar por ahora',
  nextStep: 'Siguiente paso',
  pause: 'Hacer una pausa y volver más tarde',
  pathFine: 'Pasar al siguiente paso solo te hace avanzar. No significa que nada esté decidido ni que tu familia esté de acuerdo.',
  endSettled: (title) =>
    `Has llegado al final de «${title}». No hace falta haber resuelto nada. Puedes volver a cualquier paso cuando quieras.`,
  endSkipped: (title) => `Has llegado al final de «${title}». Los pasos que te saltaste siguen abiertos para cuando los quieras.`,
  paused: 'En pausa. Tus notas están guardadas en este dispositivo. Continúa cuando quieras, o no continúes.',
  resetPath: {
    button: 'Empezar este recorrido de nuevo…',
    title: (title) => `¿Empezar «${title}» de nuevo?`,
    body: 'Se borran las notas que escribiste en los cuatro pasos de este recorrido y vuelves al paso 1. Tus otros recorridos, deseos y notas de preparación no cambian.',
    confirm: 'Sí, vaciar este recorrido',
    done: (title) => `Se ha vaciado «${title}». Has vuelto al paso 1.`,
  },
  status: { notes: 'Con notas', skipped: 'Omitido por ahora', empty: 'Sin empezar' },
  careHome: '← Inicio',
  careStartTitle: '¿Por dónde quieres empezar?',
  careCaution:
    'Prototipo: usa información de ejemplo, no datos reales. Las notas se quedan solo en este navegador y no son un documento legal ni médico.',
  careStartsAria: 'Puntos de partida',
  careCardTitle: 'Tarjeta para la conversación',
  careCardLede: 'Para leer en voz alta o tener a mano. La tarjeta solo lleva el texto preparado, nunca tus notas.',
  careCardNoPrint: 'En esta vista no se puede imprimir. Puedes mostrar la tarjeta en la pantalla tal como está.',
  careCardAria: 'Tarjeta en letra grande',
  careCardOpening: 'Para empezar',
  careCardQuestion: 'Una pregunta',
  printCard: 'Imprimir tarjeta',
  viewCard: 'Ver tarjeta en letra grande',
  careStep1: 'Paso 1 de 2',
  careNotesAria: 'Tus notas',
  changeStart: 'Cambiar punto de partida',
  continue: 'Continuar',
  careTalkFine: 'Escribir aquí es opcional. Puedes parar cuando quieras; tus notas se guardan en este dispositivo.',
  notChosen: 'Sin elegir',
  careStep2: 'Paso 2 de 2 · opcional',
  careNextLede: 'Si quieres, anota una sola cosa pequeña para después. También puedes omitirlo: no hace falta tener un plan.',
  careWhenHint: 'Sin fechas límite. Es solo un recordatorio para ti, y Endly no envía avisos.',
  skipThisStep: 'Omitir este paso',
  saveFinish: 'Guardar y terminar',
  careNextFine:
    'Anotar un siguiente paso no significa que la familia esté de acuerdo. Se guarda solo en este navegador y no se envía a nadie.',
  enoughTitle: 'Por ahora, es suficiente',
  enoughLede: 'Has llegado al final de este recorrido. No hace falta haber resuelto nada. Puedes volver cuando quieras, o no volver.',
  careNextSaved: 'Guardado solo en este navegador. No significa que nadie haya dicho que sí.',
  noNextStep: 'Sin siguiente paso por ahora, y está bien.',
  changeNext: 'Cambiar el siguiente paso',
  addNext: 'Anotar un siguiente paso',
  backToQuestion: 'Volver a la pregunta',
  careReset: {
    button: 'Empezar de nuevo…',
    title: (title) => `¿Empezar «${title}» de nuevo?`,
    body: 'Se borran tus reflexiones y el siguiente paso de este recorrido. Tus otras notas no cambian.',
    confirm: 'Sí, empezar de nuevo',
    done: 'Se ha vaciado este recorrido. Puedes elegir un punto de partida cuando quieras.',
  },
  wishesLede: 'Escribe con tus propias palabras. Cambia lo que quieras cuando cambie lo que sientes. Dejar un apartado vacío está bien.',
  wishesCaution:
    'Estas notas son para ti y para las personas con las que decidas compartirlas. No son un testamento ni un documento médico, y Endly nunca las envía a nadie.',
  clearWishes: {
    button: 'Borrar todos mis deseos…',
    title: '¿Borrar todo lo de esta página?',
    body: 'Se vacían los cinco apartados de deseos. Tus notas de las conversaciones y de preparación no cambian.',
    confirm: 'Sí, borrar mis deseos',
    done: 'Se han borrado tus deseos. Puedes escribir otros cuando quieras.',
  },
  prepLede: 'Notas sobre dónde se guardan los papeles importantes y quién puede ayudar, para que las personas de confianza sepan dónde buscar.',
  prepNoticeStrong: 'Son solo notas de preparación. ',
  prepNotice:
    'Endly no guarda documentos y no es una caja fuerte. No escribas aquí contraseñas, PIN ni números de cuenta. Escribe dónde está algo, no lo que dice.',
  clearPrep: {
    button: (label) => `Borrar «${label}»…`,
    title: (label) => `¿Borrar las notas de «${label}»?`,
    body: 'Se vacían solo las tres casillas de este apartado. Todo lo demás se queda igual.',
    confirm: 'Sí, borrar este apartado',
    done: (label) => `Se han borrado las notas de «${label}».`,
  },
  summaryMdAria: 'Resumen como texto Markdown',
  showMd: 'Mostrar el texto Markdown',
  copied: 'Copiado. Pégalo en un documento o en un correo para ti.',
  copyBlocked: 'Aquí no se ha podido copiar. El texto está seleccionado abajo; pulsa Ctrl+C (o ⌘+C) para copiarlo.',
  downloaded: 'Se ha descargado un archivo Markdown.',
  copySummary: 'Copiar resumen',
  downloadMd: 'Descargar como Markdown',
  printSummary: 'Imprimir resumen',
  printableAria: 'Resumen para imprimir',
  prepared: (date) => `Preparado el ${date}.`,
  summaryLede:
    'Todo lo que has escrito, en un solo lugar. Cópialo en un documento, envíatelo por correo o compártelo solo con quien tú elijas. También puedes usar esta copia para recuperar tus notas más adelante, en la página Tus datos.',
  summaryEmpty: 'Todavía no has escrito nada. Este resumen se va llenando a medida que añades notas.',
  summaryFramed:
    'En esta vista no se puede descargar ni imprimir. Copia el resumen y pégalo donde guardes tus notas importantes.',
  downloadName: 'resumen-endly',
  summaryHeading: 'Resumen de Endly',
  exported: (date) => `Exportado el ${date}.`,
  disclaimer:
    'Son notas personales de preparación del prototipo Endly. No son un testamento, ni instrucciones sobre cuidados o salud, ni ningún otro documento legal o médico. Que un paso tenga notas no significa que nadie haya acordado nada.',
  guidedNote: 'Notas de conversación guiada.',
  stepHeading: (step, title) => `Paso ${step}: ${title}`,
  stepMeta: (status, question) => `${status}. Pregunta: ${question}`,
  careNote: 'Anotar un paso no significa que la familia esté de acuerdo.',
  careConversation: 'Conversación',
  careStartMeta: (choice, question) => `Punto de partida: ${choice}. Pregunta: ${question}`,
  careNotStarted: 'Todavía sin empezar.',
  careSkipped: 'Omitido por ahora.',
  wishesNote: 'Los deseos pueden cambiar en cualquier momento. Estas notas no son legalmente vinculantes.',
  wishesBlock: 'Deseos',
  prepNote: 'Notas sobre dónde se guardan las cosas. Endly no guarda documentos.',
  nothingWritten: 'Todavía no hay nada escrito.',
  tooLarge: 'Este archivo es demasiado grande para ser un resumen de Endly.',
  notSummary: 'Esto no parece un resumen de Endly. Debería empezar con la línea «# Resumen de Endly» o «# Endly summary».',
  noNotes: 'Este resumen no tiene notas escritas, así que no hay nada que recuperar.',
  foundNotes: (count) => `Se ${count === 1 ? 'ha encontrado 1 nota' : `han encontrado ${count} notas`} en este resumen`,
  restoreReplace:
    'Al recuperarlas se sustituyen las notas guardadas ahora en este navegador. Si quieres conservarlas, cópialas antes desde la página Resumen.',
  restoreFresh: 'Se guardarán en este navegador. Cada recorrido empezará desde el principio.',
  restoreButton: 'Recuperar estas notas',
  restoredNotSaved: (count) =>
    `Se ${count === 1 ? 'ha recuperado 1 nota' : `han recuperado ${count} notas`} en pantalla, pero este navegador no las ha guardado. Cópialas en un lugar seguro antes de cerrar la página.`,
  restored: (count) =>
    `Se ${count === 1 ? 'ha recuperado 1 nota' : `han recuperado ${count} notas`}. Las encontrarás en cada recorrido, en Mis deseos y en Notas de preparación.`,
  checkSummary: 'Revisar este resumen',
  pasteFirst: 'Primero pega un resumen en la casilla o elige un archivo de resumen.',
  fileReadError: 'Endly no ha podido leer ese archivo. Prueba a copiar su texto en la casilla.',
  restoreHeading: 'Recuperar notas desde un resumen',
  restoreIntro:
    '¿Cambias de dispositivo o de navegador? En el antiguo, copia tu resumen desde la página Resumen. Luego pégalo aquí o elige el archivo que guardaste. Endly te muestra lo que ha encontrado y te pregunta antes de sustituir nada.',
  chooseFile: 'Elige un archivo de resumen guardado',
  pasteLabel: 'O pega el texto del resumen',
  pasteHint:
    'Empieza por «# Resumen de Endly» o «# Endly summary». Sirven resúmenes en cualquiera de los dos idiomas. No se recupera en qué paso estabas, solo lo que escribiste.',
  deleteAll: 'Borrar todas las notas de Endly de este navegador…',
  deleteTitle: '¿Borrar todo lo que Endly ha guardado en este navegador?',
  deleteBody:
    'Se eliminan tus notas de las conversaciones, en qué paso estabas en cada recorrido, la conversación sobre los cuidados y su siguiente paso, tus deseos y tus notas de preparación. No se puede deshacer. Si quieres una copia, usa antes la página Resumen.',
  deleteYes: 'Sí, borrarlo todo',
  deleted: 'Se han borrado todas las notas de Endly de este navegador.',
  deleteNoStorage:
    'Endly no ha podido acceder al almacenamiento de este navegador, así que no había nada guardado que borrar. Se han vaciado las notas de la pantalla.',
  keepNotes: 'Cancelar, conservar mis notas',
  whereStored: (key) =>
    `Tus notas se guardan solo en este navegador, en este dispositivo, en su almacenamiento local (con el nombre «${key}»). No se envían a ningún servidor y nadie puede verlas desde otro dispositivo.`,
  noStorage: 'Ahora mismo este navegador no deja que Endly guarde nada, así que tus notas solo existen mientras esta página esté abierta.',
  dataTitle: 'Tus datos y tu privacidad',
  whereHeading: 'Dónde se guardan tus notas',
  whereList: [
    'Cualquiera que use este navegador en este dispositivo podría abrir Endly y leerlas.',
    'Borrar los datos del navegador, o usar una ventana privada, puede eliminarlas.',
    'No pasan a tus otros dispositivos. Para conservar una copia, usa la página Resumen.',
  ],
  whatHeading: 'Qué es Endly y qué no es',
  whatList: [
    'Endly es un prototipo en fase inicial. Usa información de ejemplo.',
    'Las preguntas están escritas de antemano. Endly no es un orientador, y ninguna IA lee ni responde tus notas.',
    'Nada de lo que hay aquí es asesoramiento legal, médico ni económico. Las notas no crean un testamento, un poder notarial ni un documento de instrucciones sobre cuidados válido. Las normas cambian según el país, así que consulta a un profesional cualificado de donde vives.',
    'Endly nunca envía mensajes, cartas ni notas de legado a nadie.',
  ],
  languageNote: 'Tus notas son las mismas en español y en inglés. Cambiar de idioma nunca las modifica ni las borra.',
  deleteHeading: 'Borrar tus notas',
  deleteIntro: 'Puedes eliminar en cualquier momento todo lo que Endly ha guardado en este navegador.',
  titleSummary: 'Resumen',
  titleData: 'Tus datos',
};

export const UI_TEXT: Record<Lang, UI> = { en: EN, es: ES };

export let lang: Lang = 'en';
export let T: UI = EN;

export function setLang(next: Lang): void {
  lang = next;
  T = UI_TEXT[next];
  setContentLang(next);
}

/** First visit: Spanish if the browser prefers Spanish, otherwise English. */
export function detectLang(languages: readonly string[] | undefined): Lang {
  for (const l of languages ?? []) {
    const base = l.toLowerCase().slice(0, 2);
    if (base === 'es') return 'es';
    if (base === 'en') return 'en';
  }
  return 'en';
}

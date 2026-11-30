/**
 * Persistent progression state for Scene 4 — Room 404.
 * All clues start false; opening temporary panels does not mark them complete.
 */
export const INITIAL_BEDROOM_PROGRESS = Object.freeze({
  guestbookRead: false,
  mirrorClueDiscovered: false,
  clockActivated: false,
  telephoneTransmissionReceived: false,
  hiddenBoxDiscovered: false,
  calendarCodeDiscovered: false,
  boxUnlocked: false,
  recordingHeard: false,
  noteUnfolded: false,
  keyRestored: false,
  clockRestored: false,
  finalCallAnswered: false,
  doorUnlocked: false,
});

/**
 * Checks whether all prerequisite clues for a story event have been completed.
 */
export function arePrerequisitesMet(hotspot, progress) {
  if (!hotspot?.requiredFlags?.length) return true;
  return hotspot.requiredFlags.every((flag) => Boolean(progress[flag]));
}

/**
 * Object silhouette polygons calibrated directly to public/images/bedroom.jpg (1024x577).
 * Center coordinates (x, y) anchor floating hover action labels cleanly beside each object.
 */
export const BEDROOM_HOTSPOTS = [
  {
    id: 'guestbook',
    title: 'Guestbook',
    actionLabel: 'Read guestbook',
    x: 15.2,
    y: 83.2,
    svgPolygon: '50,464 178,434 255,514 116,548',
    labelPosition: 'top',
    interactionType: 'panel',
    featured: true,
    requiredFlags: [],
    placeholderDescription:
      'A heavy leather-bound Hotel 404 guestbook rests open on the writing desk.',
  },
  {
    id: 'mirror',
    title: 'Vanity Mirror',
    actionLabel: 'Look closer',
    x: 37.5,
    y: 42.5,
    svgPolygon:
      '384,162 412,174 428,208 430,248 424,288 404,316 384,326 362,316 342,288 338,248 342,208 360,174',
    labelPosition: 'top',
    interactionType: 'panel',
    requiredFlags: ['guestbookRead'],
    placeholderDescription:
      'A tarnished Victorian oval mirror reflects the dim candlelight.',
  },
  {
    id: 'clock',
    title: 'Wall Clock',
    actionLabel: 'Inspect clock',
    x: 47.7,
    y: 35.5,
    svgPolygon:
      '488,128 504,148 514,174 510,206 502,216 502,268 488,284 474,268 474,216 466,206 460,174 470,148',
    labelPosition: 'top',
    interactionType: 'panel',
    requiredFlags: ['mirrorClueDiscovered'],
    placeholderDescription: 'An ornate mahogany wall clock frozen at 4:04.',
  },
  {
    id: 'telephone',
    title: 'Antique Telephone',
    actionLabel: 'Answer telephone',
    x: 19.8,
    y: 70.2,
    svgPolygon:
      '150,378 164,362 246,362 252,378 238,402 250,444 166,456 154,434 164,398',
    labelPosition: 'top',
    interactionType: 'panel',
    requiredFlags: ['clockActivated'],
    placeholderDescription:
      'A heavy brass-and-ebony rotary telephone sits beside the guestbook.',
  },
  {
    id: 'bed',
    title: 'Four-Poster Bed',
    actionLabel: 'Search beneath',
    x: 72.0,
    y: 72.0,
    svgPolygon:
      '602,366 742,354 780,334 862,332 888,358 886,472 786,496 632,482 590,442',
    labelPosition: 'top',
    interactionType: 'panel',
    requiredFlags: ['telephoneTransmissionReceived'],
    placeholderDescription:
      'Deep shadows gather beneath the burgundy-draped bedframe.',
  },
  {
    id: 'calendar',
    title: 'Wall Calendar',
    actionLabel: 'Check date',
    x: 58.3,
    y: 37.5,
    svgPolygon: '556,174 638,174 638,258 556,258',
    labelPosition: 'top',
    interactionType: 'panel',
    requiredFlags: ['hiddenBoxDiscovered'],
    placeholderDescription:
      'A yellowed parchment calendar pinned to the emerald paneling.',
  },
  {
    id: 'door',
    title: 'Exit Door',
    actionLabel: 'Try the door',
    x: 91.5,
    y: 44.5,
    svgPolygon: '890,126 988,92 988,305 942,364 942,468 892,452',
    labelPosition: 'left',
    interactionType: 'panel',
    requiredFlags: ['keyRestored'],
    placeholderDescription: 'The door is locked. Something is missing...',
    unlockedDescription: 'The restored key turns smoothly in the brass lock.',
  },
  {
    id: 'portrait',
    title: 'Framed Portrait',
    actionLabel: 'Observe portrait',
    x: 78.2,
    y: 36.0,
    svgPolygon: '738,108 856,108 856,304 738,304',
    labelPosition: 'top',
    interactionType: 'panel',
    supportsEyeMovementPlaceholder: true,
    requiredFlags: [],
    placeholderDescription:
      'A solemn oil portrait hangs beside the bed. Its eyes seem unsettlingly aware.',
  },
  {
    id: 'lamp',
    title: 'Bedside Lamp',
    actionLabel: 'Switch light',
    x: 95.8,
    y: 59.5,
    svgPolygon:
      '970,294 1002,294 1018,342 996,346 998,392 972,392 974,346 956,342',
    labelPosition: 'left',
    interactionType: 'toggle-lamp',
    requiredFlags: [],
  },
  {
    id: 'bell',
    title: 'Reception Bell',
    actionLabel: 'Ring bell',
    x: 28.6,
    y: 79.0,
    svgPolygon: '273,470 278,444 293,435 308,444 313,470 293,476',
    labelPosition: 'top',
    interactionType: 'ring-bell',
    requiredFlags: [],
  },
];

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
 * Object silhouette polygons calibrated directly to public/images/room-404-wide.png (1670x942).
 * Center coordinates (x, y) anchor floating hover action labels cleanly beside each object.
 */
export const BEDROOM_HOTSPOTS = [
  {
    id: 'guestbook',
    title: 'Guestbook',
    actionLabel: 'Read guestbook',
    x: 16.0,
    y: 84.5,
    svgPolygon: '92,792 268,740 442,846 218,908',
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
    x: 37.1,
    y: 43.0,
    svgPolygon:
      '620,276 664,300 694,356 702,424 690,488 656,530 618,544 580,530 544,488 534,424 544,356 576,300',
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
    x: 47.8,
    y: 37.5,
    svgPolygon:
      '798,258 824,292 842,340 838,396 818,424 812,486 798,494 784,486 778,424 758,396 754,340 772,292',
    labelPosition: 'top',
    interactionType: 'panel',
    requiredFlags: ['mirrorClueDiscovered'],
    placeholderDescription: 'An ornate mahogany wall clock frozen at 4:04.',
  },
  {
    id: 'telephone',
    title: 'Antique Telephone',
    actionLabel: 'Answer telephone',
    x: 17.8,
    y: 69.0,
    svgPolygon:
      '214,618 242,590 364,590 388,618 366,674 388,738 228,750 206,722 224,668',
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
    x: 70.5,
    y: 71.0,
    svgPolygon:
      '948,600 1168,592 1236,544 1396,542 1422,592 1420,762 1248,800 1004,782 930,722',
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
    x: 57.2,
    y: 40.5,
    svgPolygon: '886,304 1024,304 1024,458 886,458',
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
    x: 90.0,
    y: 48.0,
    svgPolygon: '1416,262 1606,184 1606,506 1528,582 1528,798 1422,768',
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
    x: 75.0,
    y: 38.0,
    svgPolygon: '1160,236 1344,214 1344,506 1160,506',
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
    x: 94.0,
    y: 58.0,
    svgPolygon:
      '1534,472 1584,472 1626,568 1574,574 1576,638 1542,638 1544,574 1502,568',
    labelPosition: 'left',
    interactionType: 'toggle-lamp',
    requiredFlags: [],
  },
  {
    id: 'bell',
    title: 'Reception Bell',
    actionLabel: 'Ring bell',
    x: 27.0,
    y: 78.5,
    svgPolygon: '410,774 422,724 452,704 482,724 494,774 452,784',
    labelPosition: 'top',
    interactionType: 'ring-bell',
    requiredFlags: [],
  },
];

const STORAGE_KEY = 'hotel404_guestbook_entries_v1';

export const FICTIONAL_GUESTS = [
  {
    id: 'guest-001',
    number: 'Guest No. 001',
    name: 'Eleanor',
    date: '4 April, 1904',
    quote: 'A beautiful hotel. Though I cannot remember arriving.',
    isCanonical: true,
  },
  {
    id: 'guest-002',
    number: 'Guest No. 002',
    name: 'Arthur',
    date: '4 April, 1924',
    quote: "The clock hasn't moved. Neither has the date.",
    isCanonical: true,
  },
  {
    id: 'guest-003',
    number: 'Guest No. 003',
    name: 'Evelyn',
    date: '4 April, 1964',
    quote:
      'The receptionist lied. The key he gave me opens nothing. There must be another way.',
    isCanonical: true,
  },
  {
    id: 'guest-004',
    number: 'Guest No. 004',
    name: 'Unknown',
    date: '4 April, ????',
    quote: 'THE MIRROR!! Look at the mirror. It knows something.',
    isCanonical: true,
  },
];

function safeReadStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function safeWriteStorage(entries) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export function getMissingUrlPath() {
  if (typeof window === 'undefined') return '/404';
  return window.location.pathname || '/';
}

/**
 * Ensures Guest No. 005 — You exists once without duplicating across openings.
 */
export function loadGuestbookEntries() {
  const existing = safeReadStorage();
  const missingUrl = getMissingUrlPath();

  if (existing && existing.length > 0) {
    const hasCurrentVisitor = existing.some(
      (entry) => entry.id === 'guest-005-current'
    );
    if (hasCurrentVisitor) return existing;
  }

  const base = existing || [];
  const nextNumber = `Guest No. ${String(5 + base.length).padStart(3, '0')}`;
  const currentVisitor = {
    id: 'guest-005-current',
    number: existing ? nextNumber : 'Guest No. 005',
    name: 'You',
    date: '4 April',
    status: 'Checked in. Checkout pending.',
    missingUrl,
    message: '',
    signed: false,
  };

  const updated = [...base, currentVisitor];
  safeWriteStorage(updated);
  return updated;
}

/**
 * Signs or updates the current visitor's local guestbook entry (stored in localStorage).
 */
export function signGuestbookEntry({ name, message }) {
  const entries = loadGuestbookEntries();
  const cleanName = (name || '').trim() || 'You';
  const cleanMsg = (message || '').trim();

  const updated = entries.map((entry) =>
    entry.id === 'guest-005-current'
      ? {
          ...entry,
          name: cleanName,
          message: cleanMsg || entry.message,
          signed: true,
        }
      : entry
  );

  safeWriteStorage(updated);
  return updated;
}

/**
 * Updates Guest No. 005 status when checking out (Go Home ending).
 */
export function markGuestCheckedOut() {
  const entries = loadGuestbookEntries();
  const updated = entries.map((entry) =>
    entry.id === 'guest-005-current'
      ? {
          ...entry,
          status: 'Escaped',
        }
      : entry
  );
  safeWriteStorage(updated);
  return updated;
}

/**
 * Appends a single voluntary return entry when choosing Return to the Room.
 */
export function appendVoluntaryReturnEntry() {
  const entries = loadGuestbookEntries();
  const alreadyRecorded = entries.some(
    (entry) => entry.id === 'guest-return-voluntary'
  );
  if (alreadyRecorded) return entries;

  const entryNumber = `Guest No. ${String(5 + entries.length).padStart(3, '0')}`;
  const updated = [
    ...entries,
    {
      id: 'guest-return-voluntary',
      number: entryNumber,
      name: 'Guest',
      date: '4 April',
      status: 'Guest returned voluntarily.',
      missingUrl: getMissingUrlPath(),
      message: 'Guest returned voluntarily.',
      signed: true,
    },
  ];
  safeWriteStorage(updated);
  return updated;
}

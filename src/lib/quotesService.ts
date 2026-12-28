import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  Unsubscribe,
} from 'firebase/firestore';
import {
  AdminMemberRecord,
  InterestOption,
  OpeningsCount,
  PipelineStage,
  PropertyType,
  QUOTE_VALIDATION,
  QuoteRequestRecord,
} from '../types/quote';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

const QUOTE_REQUESTS_COLLECTION = 'quoteRequests';
const ADMINS_COLLECTION = 'admins';

export interface CreateQuoteRequestInput {
  name: string;
  email: string;
  phone: string;
  propertyType: PropertyType;
  openings: OpeningsCount;
  interests: InterestOption[];
}

function generateRequestId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `qr_${Date.now()}_${randomPart}`;
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function mapQuoteDoc(id: string, data: Record<string, unknown>): QuoteRequestRecord {
  return {
    id,
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    propertyType: (data.propertyType as PropertyType) ?? 'house',
    openings: (data.openings as OpeningsCount) ?? '1',
    interests: Array.isArray(data.interests) ? (data.interests as InterestOption[]) : [],
    status: (data.status as PipelineStage) ?? 'new',
    notes: String(data.notes ?? ''),
    source: 'website_quote_quiz',
    createdAt: toDateOrNull(data.createdAt),
    updatedAt: toDateOrNull(data.updatedAt),
  };
}

export async function submitQuoteRequest(input: CreateQuoteRequestInput): Promise<string> {
  const trimmedName = input.name.trim().slice(0, QUOTE_VALIDATION.NAME_MAX_LENGTH);
  const trimmedEmail = input.email.trim().slice(0, QUOTE_VALIDATION.EMAIL_MAX_LENGTH);
  const trimmedPhone = input.phone.trim().slice(0, QUOTE_VALIDATION.PHONE_MAX_LENGTH);
  const uniqueInterests = Array.from(new Set(input.interests)).slice(
    0,
    QUOTE_VALIDATION.MAX_INTERESTS
  );

  if (
    trimmedName.length < QUOTE_VALIDATION.NAME_MIN_LENGTH ||
    !QUOTE_VALIDATION.EMAIL_PATTERN.test(trimmedEmail) ||
    trimmedPhone.length < QUOTE_VALIDATION.PHONE_MIN_LENGTH ||
    uniqueInterests.length < QUOTE_VALIDATION.MIN_INTERESTS
  ) {
    throw new Error('Please complete all required quote fields.');
  }

  const requestId = generateRequestId();
  const path = `${QUOTE_REQUESTS_COLLECTION}/${requestId}`;

  try {
    await setDoc(doc(db, QUOTE_REQUESTS_COLLECTION, requestId), {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      propertyType: input.propertyType,
      openings: input.openings,
      interests: uniqueInterests,
      status: 'new',
      notes: '',
      source: 'website_quote_quiz',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsStaffAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email && user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `${ADMINS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export function subscribeQuoteRequests(
  onData: (items: QuoteRequestRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, QUOTE_REQUESTS_COLLECTION),
    where('source', '==', 'website_quote_quiz')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records = snapshot.docs
        .map((d) => mapQuoteDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => {
          const timeA = a.createdAt?.getTime() ?? 0;
          const timeB = b.createdAt?.getTime() ?? 0;
          return timeB - timeA;
        });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, QUOTE_REQUESTS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function getQuoteRequestById(id: string): Promise<QuoteRequestRecord | null> {
  const path = `${QUOTE_REQUESTS_COLLECTION}/${id}`;
  try {
    const snap = await getDoc(doc(db, QUOTE_REQUESTS_COLLECTION, id));
    if (!snap.exists()) {
      return null;
    }
    return mapQuoteDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateQuoteRequestPipeline(
  id: string,
  updates: { status: PipelineStage; notes: string }
): Promise<void> {
  const path = `${QUOTE_REQUESTS_COLLECTION}/${id}`;
  const sanitizedNotes = updates.notes.slice(0, QUOTE_VALIDATION.NOTES_MAX_LENGTH);

  try {
    await updateDoc(doc(db, QUOTE_REQUESTS_COLLECTION, id), {
      status: updates.status,
      notes: sanitizedNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAdminMembers(
  onData: (members: AdminMemberRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, ADMINS_COLLECTION), where('role', '==', 'admin'));
  return onSnapshot(
    q,
    (snapshot) => {
      const members: AdminMemberRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          email: String(data.email ?? ''),
          role: 'admin',
          displayName: data.displayName ? String(data.displayName) : undefined,
          createdAt: toDateOrNull(data.createdAt),
        };
      });
      onData(members);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, ADMINS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function addAdminMember(input: {
  uid: string;
  email: string;
  displayName?: string;
}): Promise<void> {
  const uid = input.uid.trim();
  const email = input.email.trim().slice(0, QUOTE_VALIDATION.EMAIL_MAX_LENGTH);
  const displayName = input.displayName?.trim().slice(0, QUOTE_VALIDATION.NAME_MAX_LENGTH);

  if (!/^[a-zA-Z0-9_\-]+$/.test(uid) || !QUOTE_VALIDATION.EMAIL_PATTERN.test(email)) {
    throw new Error('Provide a valid Firebase UID and staff email address.');
  }

  const path = `${ADMINS_COLLECTION}/${uid}`;
  try {
    await setDoc(doc(db, ADMINS_COLLECTION, uid), {
      email,
      role: 'admin',
      ...(displayName ? { displayName } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

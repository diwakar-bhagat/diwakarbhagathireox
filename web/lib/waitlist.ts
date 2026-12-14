import { getFirebaseApp } from "./firebase";
import { normalizeEmail } from "./newsletter";

// Collection, fields and limits must match firebase/firestore.rules.
const COLLECTION = "call_waitlist";
export const LIMITS = { company: 120, useCase: 1000, countries: 200 } as const;

export type WaitlistRequest = {
  email: string;
  company: string;
  useCase: string;
  countries: string;
  timing: "" | "now" | "february";
};
export type WaitlistField = keyof WaitlistRequest;
export type WaitlistErrors = Partial<Record<WaitlistField, string>>;

export const EMPTY_REQUEST: WaitlistRequest = { email: "", company: "", useCase: "", countries: "", timing: "" };

const tooLong = (limit: number) => `Keep this under ${limit.toLocaleString("en-IN")} characters.`;

export function checkRequest(raw: WaitlistRequest): { errors: WaitlistErrors; request: WaitlistRequest | null } {
  const email = normalizeEmail(raw.email);
  const company = raw.company.trim();
  const useCase = raw.useCase.trim();
  const countries = raw.countries.trim();

  const errors: WaitlistErrors = {};
  if (!email) errors.email = "Enter your email as name@company.com.";
  if (!company) errors.company = "Enter your company's name.";
  else if (company.length > LIMITS.company) errors.company = tooLong(LIMITS.company);
  if (!useCase) errors.useCase = "Describe the calls in a sentence or two.";
  else if (useCase.length > LIMITS.useCase) errors.useCase = tooLong(LIMITS.useCase);
  if (countries.length > LIMITS.countries) errors.countries = tooLong(LIMITS.countries);
  if (!raw.timing) errors.timing = "Choose when you need it.";

  if (!email || Object.keys(errors).length > 0) return { errors, request: null };
  return { errors, request: { email, company, useCase, countries, timing: raw.timing } };
}

export async function joinWaitlist(request: WaitlistRequest): Promise<void> {
  const { addDoc, collection, getFirestore, serverTimestamp } = await import("firebase/firestore");
  await addDoc(collection(getFirestore(getFirebaseApp()), COLLECTION), {
    ...request,
    status: "new",
    createdAt: serverTimestamp(),
  });
}

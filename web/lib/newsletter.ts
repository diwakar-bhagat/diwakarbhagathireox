import { getFirebaseApp } from "./firebase";

// Must match firebase/firestore.rules (collection, document id, fields).
const COLLECTION = "newsletter_subscribers";

export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  return /^\S+@\S+\.\S+$/.test(email) ? email : null;
}

export async function subscribeToNewsletter(
  email: string,
  source = "footer",
): Promise<{ status: "subscribed" | "exists" }> {
  const normalized = normalizeEmail(email);
  if (!normalized) throw new Error("invalid-email");

  const { doc, getDoc, getFirestore, serverTimestamp, setDoc } = await import("firebase/firestore");
  const ref = doc(getFirestore(getFirebaseApp()), COLLECTION, normalized);

  if ((await getDoc(ref)).exists()) return { status: "exists" };

  try {
    await setDoc(ref, {
      email: normalized,
      emailLower: normalized,
      source,
      status: "active",
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // The rules only allow create, so a racing duplicate write is denied.
    if ((error as { code?: string }).code === "permission-denied" && (await getDoc(ref)).exists()) {
      return { status: "exists" };
    }
    throw error;
  }
  return { status: "subscribed" };
}

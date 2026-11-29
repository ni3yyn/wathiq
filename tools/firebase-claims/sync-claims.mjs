import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = "whatheeq";

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  throw new Error(
    "Set GOOGLE_APPLICATION_CREDENTIALS to a Firebase service-account JSON file. Never commit that file."
  );
}

initializeApp({ credential: applicationDefault(), projectId });
const auth = getAuth();

let pageToken;
let scanned = 0;
let updated = 0;
let unchanged = 0;

do {
  const page = await auth.listUsers(1000, pageToken);
  pageToken = page.pageToken;

  for (const user of page.users) {
    scanned += 1;
    const existing = user.customClaims || {};
    if (existing.role === "authenticated") {
      unchanged += 1;
      continue;
    }

    // Preserve all other server-set custom claims.
    await auth.setCustomUserClaims(user.uid, {
      ...existing,
      role: "authenticated",
    });
    updated += 1;
  }
} while (pageToken);

console.log(
  JSON.stringify({ projectId, scanned, updated, unchanged }, null, 2)
);

import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = "whatheeq";
const shopAdminEmail = "ni3yyn@gmail.com";

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  throw new Error(
    "Set GOOGLE_APPLICATION_CREDENTIALS to a Firebase service-account JSON file. Never commit that file."
  );
}

initializeApp({ credential: applicationDefault(), projectId });
const auth = getAuth();

// The Supabase integration is shop-only. Only the allowlisted shop admin
// needs the authenticated database role; never enumerate or modify all users.
const user = await auth.getUserByEmail(shopAdminEmail);
const existing = user.customClaims || {};

if (existing.role === "authenticated") {
  console.log(JSON.stringify({
    projectId,
    uid: user.uid,
    email: shopAdminEmail,
    updated: false,
    reason: "claim_already_present",
  }, null, 2));
} else {
  // Preserve every other server-set custom claim.
  await auth.setCustomUserClaims(user.uid, {
    ...existing,
    role: "authenticated",
  });

  console.log(JSON.stringify({
    projectId,
    uid: user.uid,
    email: shopAdminEmail,
    updated: true,
  }, null, 2));
}

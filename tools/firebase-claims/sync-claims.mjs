import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = "whatheeq";
const shopAdminUid = "Nlek1lx0lqUKD5zgWqUdcqacleX2";

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  throw new Error(
    "Set GOOGLE_APPLICATION_CREDENTIALS to a Firebase service-account JSON file. Never commit that file."
  );
}

initializeApp({ credential: applicationDefault(), projectId });
const firebaseAuth = getAuth();

// Scope this claim to the single, allowlisted Wathiq shop administrator.
// Preserve every other server-set custom claim and never enumerate users.
const user = await firebaseAuth.getUser(shopAdminUid);
const existing = user.customClaims || {};
const needsUpdate = existing.role !== "authenticated";

if (needsUpdate) {
  await firebaseAuth.setCustomUserClaims(user.uid, {
    ...existing,
    role: "authenticated",
  });
}

const verified = await firebaseAuth.getUser(user.uid);
if (verified.customClaims?.role !== "authenticated") {
  throw new Error("SHOP_ADMIN_ROLE_CLAIM_VERIFICATION_FAILED");
}

console.log(JSON.stringify({
  projectId,
  updated: needsUpdate,
  verified: true,
}, null, 2));

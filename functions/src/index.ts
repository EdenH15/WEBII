import * as admin from "firebase-admin";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onRequest } from "firebase-functions/v2/https";

export const incrementPageView = onRequest(async (req, res) => {
  try {
    // basic CORS (MVP)
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    if (req.method !== "POST") {
      res.status(405).json({ error: "Use POST" });
      return;
    }

    const pageId = String(req.body?.pageId ?? "").trim();
    if (!pageId) {
      res.status(400).json({ error: "Missing pageId" });
      return;
    }

    const pageRef = admin.firestore().doc(`pages/${pageId}`);

    await pageRef.update({
      viewsCount: admin.firestore.FieldValue.increment(1),
      lastViewedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message ?? e) });
  }
});

admin.initializeApp();

export const onSurveyResponseCreated = onDocumentCreated(
  "pages/{pageId}/responses/{responseId}",
  async (event) => {
    const pageId = event.params.pageId;
    const pageRef = admin.firestore().doc(`pages/${pageId}`);

    // increment responsesCount on the page
    await pageRef.update({
      responsesCount: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
);

import {
  getClientIdentifierFromRequest,
  processChatRequest,
} from "../lib/challenge";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const result = await processChatRequest({
    message: req.body?.message,
    history: req.body?.history,
    clientId: getClientIdentifierFromRequest(req),
  });

  return res.status(result.status).json(result.body);
}

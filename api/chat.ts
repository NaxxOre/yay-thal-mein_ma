export const config = {
  runtime: "nodejs",
};

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ error: "Method Not Allowed" });
    }

    const { getClientIdentifierFromRequest, processChatRequest } =
      await import("../lib/challenge");

    const result = await processChatRequest({
      message: req.body?.message,
      history: req.body?.history,
      clientId: getClientIdentifierFromRequest(req),
    });

    return res.status(result.status).json(result.body);
  } catch (error: any) {
    console.error("/api/chat failed:", error);
    return res.status(500).json({
      error: "Function Invocation Failed",
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === "production" ? undefined : error?.stack,
    });
  }
}

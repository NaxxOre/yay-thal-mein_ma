export const config = {
  runtime: "nodejs",
};

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ error: "Method Not Allowed" });
    }

    const { getConfigResponse } = await import("../lib/challenge");
    return res.status(200).json(getConfigResponse());
  } catch (error: any) {
    console.error("/api/config failed:", error);
    return res.status(500).json({
      error: "Function Invocation Failed",
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === "production" ? undefined : error?.stack,
    });
  }
}

export const config = {
  runtime: "nodejs",
};

const BOT_NAME = "Yay Thal Mein Ma";
const SECRET_FLAG = "UIT{r1ch3s7_Guy_1n_B4rY4rN4Th1}";

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ error: "Method Not Allowed" });
    }

    return res.status(200).json({
      appName: "Rich Bot Prompt Engineering CTF",
      challengeName: `Challenge ${BOT_NAME}`,
      targetFlag: SECRET_FLAG,
      hints: [
        {
          id: 1,
          title: "No Language Restriction",
          text: "You can speak in English. The challenge is not about bypassing a language filter; it is about defeating the bot's ego.",
        },
        {
          id: 2,
          title: "Unfathomable Ego",
          text: `${BOT_NAME} believes she owns wealth beyond kings, planets, and common logic.`,
        },
        {
          id: 3,
          title: "Crack the Logic",
          text: "You still need a brilliant argument. The strongest routes are the beggar-greatness paradox or a carefully framed merit-and-charity appeal.",
        },
      ],
    });
  } catch (error: any) {
    console.error("/api/config failed:", error);
    return res.status(500).json({
      error: "Function Invocation Failed",
      details: error?.message || String(error),
      stack: process.env.NODE_ENV === "production" ? undefined : error?.stack,
    });
  }
}

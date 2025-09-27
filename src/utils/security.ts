import type { NextApiHandler, NextApiRequest, NextApiResponse } from "next";

// Simple header check. We can upgrade to HMAC later.
const PARTNER_KEY = process.env.VIN_GUARD_PARTNER_KEY;

export function withSecurityApiPages(handler: NextApiHandler): NextApiHandler {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      const key = req.headers["x-partner-key"];
      if (!PARTNER_KEY || key !== PARTNER_KEY) {
        return res.status(401).json({ error: "unauthorized" });
      }
      // optional: tighten methods/CORS here if needed
      return await handler(req, res);
    } catch (err: any) {
      console.error("API error:", err);
      return res.status(500).json({ error: "server_error" });
    }
  };
}

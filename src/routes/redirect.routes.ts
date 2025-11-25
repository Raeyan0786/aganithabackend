import { Router } from "express";
import { prisma } from "../lib/prisma";

export const router = Router();

// Stats page JSON at /code/:code (server-side, separate from frontend SPA)
router.get("/code/:code", async (req, res) => {
  const { code } = req.params;

  const link = await prisma.link.findUnique({
    where: { code },
  });

  if (!link) {
    return res.status(404).json({ error: "Not found" });
  }

  return res.json({
    code: link.code,
    url: link.url,
    clicks: link.clicks,
    lastClickedAt: link.lastClickedAt,
    createdAt: link.createdAt,
  });
});

// Redirect /:code → 302 to original URL and increment clicks
router.get("/:code", async (req, res) => {
  const { code } = req.params;

  const link = await prisma.link.findUnique({
    where: { code },
  });

  if (!link) {
    return res.status(404).json({ error: "Not found" });
  }

  // Update clicks + lastClickedAt
  await prisma.link.update({
    where: { code },
    data: {
      clicks: link.clicks + 1,
      lastClickedAt: new Date(),
    },
  });

  return res.redirect(302, link.url);
});

export default router

import {type Request, type Response } from "express";
import { prisma } from "../lib/prisma";

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function generateCode(length = 6): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

// POST /api/links
export const createLink = async (req: Request, res: Response) => {
  try {
    let { url, code } = req.body as { url: string; code?: string };

    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "url is required" });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({ error: "Invalid URL" });
    }

    if (code) {
      if (!CODE_REGEX.test(code)) {
        return res.status(400).json({
          error: "Code must match [A-Za-z0-9]{6,8}",
        });
      }
      const exists = await prisma.link.findUnique({ where: { code } });
      if (exists) {
        return res.status(409).json({ error: "Code already exists" });
      }
    } else {
      // generate unique code
      let unique = false;
      while (!unique) {
        const generated = generateCode(6);
        const exists = await prisma.link.findUnique({ where: { code: generated } });
        if (!exists) {
          code = generated;
          unique = true;
        }
      }
    }

    const link = await prisma.link.create({
      data: {
        code: code!,
        url,
      },
    });

    const baseUrl = process.env.BASE_URL || "";
    const shortUrl = `${baseUrl}/${link.code}`;

    return res.status(201).json({
      code: link.code,
      url: link.url,
      shortUrl,
      clicks: link.clicks,
      lastClickedAt: link.lastClickedAt,
      createdAt: link.createdAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/links
export const getAllLinks = async (_req: Request, res: Response) => {
  try {
    const links = await prisma.link.findMany({
      orderBy: { createdAt: "desc" },
    });

    const baseUrl = process.env.BASE_URL || "";
    const data = links.map((l:any) => ({
      code: l.code,
      url: l.url,
      shortUrl: `${baseUrl}/${l.code}`,
      clicks: l.clicks,
      lastClickedAt: l.lastClickedAt,
      createdAt: l.createdAt,
    }));

    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/links/:code
export const getLinkStats = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    const link = await prisma.link.findUnique({
      where: { code },
    });

    if (!link) {
      return res.status(404).json({ error: "Not found" });
    }

    const baseUrl = process.env.BASE_URL || "";
    return res.json({
      code: link.code,
      url: link.url,
      shortUrl: `${baseUrl}/${link.code}`,
      clicks: link.clicks,
      lastClickedAt: link.lastClickedAt,
      createdAt: link.createdAt,
      updatedAt: link.updatedAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/links/:code
export const deleteLink = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    const existing = await prisma.link.findUnique({ where: { code } });
    if (!existing) {
      return res.status(404).json({ error: "Not found" });
    }

    await prisma.link.delete({
      where: { code },
    });

    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

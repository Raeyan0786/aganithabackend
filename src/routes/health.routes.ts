import { Router } from "express";

const router:Router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    ok: true,
    version: "1.0",
    uptime: process.uptime(),
  });
});

export default router;

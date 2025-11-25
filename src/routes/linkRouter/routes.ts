import { Router } from "express";
import {
  createLink,
  getAllLinks,
  getLinkStats,
  deleteLink,
} from "../../controllers/link.controller";

 const router = Router();

router.post("/", createLink);
router.get("/", getAllLinks);
router.get("/:code", getLinkStats);
router.delete("/:code", deleteLink);

export default router;
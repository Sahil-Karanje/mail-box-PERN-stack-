import express from "express";
import {
  sendMail,
  getInbox,
  getSentMails,
  getDrafts,
  toggleStarMail,
  deleteMail,
  getMailById,
  searchMails,
  forwardMail,
  getScheduledMails,
} from "../controllers/mailController.js";
import { protect } from "../middlewares/Authentication.js";
import { upload } from "../middlewares/upload.js";

const router = express.Router();

router.post("/send", protect, upload.array("attachments"), sendMail);
router.post("/forward", protect, forwardMail);
router.get("/inbox", protect, getInbox);
router.get("/sent", protect, getSentMails);
router.get("/drafts", protect, getDrafts);
router.get("/scheduled", protect, getScheduledMails);
router.get("/search", protect, searchMails);
router.put("/star/:id", protect, toggleStarMail);
router.delete("/:id", protect, deleteMail);
router.get("/:id", protect, getMailById);

export default router;

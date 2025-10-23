import models from "../models/index.js";
const { Mail, User } = models;
import { Op } from "sequelize";

export const sendMail = async (req, res) => {
  try {
    const {
      to,
      subject,
      body,
      is_draft = false,
      is_starred = false,
      is_forwarded = false,
      forwarded_from = null,
      status = "sent", // "sent" or "scheduled"
      sent_at, // optional: only used for scheduled mails
    } = req.body;

    const sender_id = req.user?.id;
    if (!sender_id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!to || !subject || !body) {
      return res
        .status(400)
        .json({ message: "To, subject, and body are required." });
    }

    const receiver = await User.findOne({ where: { email: to } });
    if (!receiver) {
      return res
        .status(404)
        .json({ message: `Receiver email '${to}' not found.` });
    }

    const attachments = req.files?.map((file) => file.filename) || [];

    const newMail = await Mail.create({
      sender_id,
      receiver_email: receiver.email,
      subject,
      body,
      is_draft,
      is_starred,
      is_forwarded,
      forwarded_from,
      attachments,
      status,
      sent_at:
        status === "scheduled" && sent_at ? new Date(sent_at) : new Date(), // ✅ Correct sent_at logic
    });

    res.status(201).json({
      message:
        status === "scheduled"
          ? "Mail scheduled successfully."
          : "Mail sent successfully.",
      mail: newMail,
    });
  } catch (error) {
    console.error("Send Mail Error:", error.message);
    res.status(500).json({ message: "Server error while sending mail." });
  }
};

export const forwardMail = async (req, res) => {
  try {
    const { to, originalMailId } = req.body;
    const sender_id = req.user?.id;

    if (!to || !originalMailId)
      return res
        .status(400)
        .json({ message: "Missing recipient or original mail ID." });

    const original = await Mail.findByPk(originalMailId);
    if (!original)
      return res.status(404).json({ message: "Original mail not found." });

    const receiver = await User.findOne({ where: { email: to } });
    if (!receiver)
      return res
        .status(404)
        .json({ message: `Receiver email '${to}' not found.` });

    const forwardedMail = await Mail.create({
      sender_id,
      receiver_email: receiver.email,
      subject: `Fwd: ${original.subject}`,
      body: original.body,
      attachments: original.attachments,
      is_forwarded: true,
      forwarded_from: original.sender_id ? original.sender?.email : null,
    });

    res
      .status(201)
      .json({ message: "Mail forwarded successfully.", mail: forwardedMail });
  } catch (error) {
    console.error("Forward Mail Error:", error.message);
    res.status(500).json({ message: "Server error while forwarding mail." });
  }
};

export const getInbox = async (req, res) => {
  try {
    const userEmail = req.user.email;

    const mails = await Mail.findAll({
      where: {
        receiver_email: userEmail,
        is_draft: false,
        status: "sent",
      },
      order: [["createdAt", "DESC"]],
      include: [
        { model: User, as: "sender", attributes: ["id", "Name", "email"] },
      ],
    });

    res.json(mails);
  } catch (error) {
    console.error("Inbox Error:", error.message);
    res.status(500).json({ message: "Server error fetching inbox" });
  }
};

export const getSentMails = async (req, res) => {
  try {
    const userId = req.user.id;

    const mails = await Mail.findAll({
      where: {
        sender_id: userId,
        is_draft: false,
        status: "sent", // ✅ Only include mails that have actually been sent
      },
      order: [["createdAt", "DESC"]],
    });

    res.json(mails);
  } catch (error) {
    console.error("Sent Error:", error.message);
    res.status(500).json({ message: "Server error fetching sent mails" });
  }
};

export const getDrafts = async (req, res) => {
  try {
    const userId = req.user.id;

    const drafts = await Mail.findAll({
      where: { sender_id: userId, is_draft: true },
      order: [["createdAt", "DESC"]],
    });

    res.json(drafts);
  } catch (error) {
    console.error("Drafts Error:", error.message);
    res.status(500).json({ message: "Server error fetching drafts" });
  }
};

export const toggleStarMail = async (req, res) => {
  try {
    const mailId = req.params.id;
    const mail = await Mail.findByPk(mailId);

    if (!mail) return res.status(404).json({ message: "Mail not found" });

    mail.is_starred = !mail.is_starred;
    await mail.save();

    res.json({
      message: mail.is_starred ? "Mail starred" : "Mail unstarred",
      mail,
    });
  } catch (error) {
    console.error("Star Error:", error.message);
    res.status(500).json({ message: "Server error while starring mail" });
  }
};

export const deleteMail = async (req, res) => {
  try {
    const mailId = req.params.id;
    const userId = req.user.id;
    const userEmail = req.user.email;

    const mail = await Mail.findByPk(mailId);

    if (!mail) return res.status(404).json({ message: "Mail not found" });

    if (mail.sender_id !== userId && mail.receiver_email !== userEmail) {
      return res
        .status(403)
        .json({ message: "Unauthorized to delete this mail" });
    }

    await mail.destroy();
    res.json({ message: "Mail deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error.message);
    res.status(500).json({ message: "Server error while deleting mail" });
  }
};

export const getMailById = async (req, res) => {
  try {
    const mailId = req.params.id;

    const mail = await Mail.findByPk(mailId, {
      include: [
        { model: User, as: "sender", attributes: ["id", "Name", "email"] },
      ],
    });

    if (!mail) return res.status(404).json({ message: "Mail not found" });

    res.json(mail);
  } catch (error) {
    console.error("MailView Error:", error.message);
    res.status(500).json({ message: "Server error fetching mail" });
  }
};

export const searchMails = async (req, res) => {
  const query = req.query.query?.trim();
  const context = req.query.context || "all";
  const userEmail = req.user?.email;
  const userId = req.user?.id;

  if (!query || !userEmail) {
    return res
      .status(400)
      .json({ error: "Search query and user context are required." });
  }

  try {
    const baseConditions = {
      [Op.or]: [
        { subject: { [Op.iLike]: `%${query}%` } },
        { body: { [Op.iLike]: `%${query}%` } },
        { receiver_email: { [Op.iLike]: `%${query}%` } },
        { "$sender.Name$": { [Op.iLike]: `%${query}%` } },
        { "$sender.email$": { [Op.iLike]: `%${query}%` } },
      ],
      is_deleted: false,
    };

    let contextFilter = {};

    switch (context) {
      case "inbox":
        contextFilter = { receiver_email: userEmail, is_draft: false };
        break;
      case "sent":
        contextFilter = { sender_id: userId, is_draft: false };
        break;
      case "starred":
        contextFilter = {
          is_starred: true,
          [Op.or]: [{ receiver_email: userEmail }, { sender_id: userId }],
        };
        break;
      case "drafts":
        contextFilter = { sender_id: userId, is_draft: true };
        break;
      default:
        contextFilter = {
          [Op.or]: [{ receiver_email: userEmail }, { sender_id: userId }],
        };
    }

    const results = await Mail.findAll({
      where: {
        [Op.and]: [contextFilter, baseConditions],
      },
      include: [
        {
          model: User,
          as: "sender",
          attributes: ["id", "Name", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(results);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
};

export const getScheduledMails = async (req, res) => {
  try {
    const userId = req.user.id;

    const mails = await Mail.findAll({
      where: {
        sender_id: userId,
        status: "scheduled",
        is_draft: false,
      },
      order: [["sent_at", "ASC"]],
      include: [
        { model: User, as: "sender", attributes: ["id", "Name", "email"] },
      ],
    });

    res.json(mails);
  } catch (error) {
    console.error("Scheduled Error:", error.message);
    res.status(500).json({ message: "Server error fetching scheduled mails" });
  }
};

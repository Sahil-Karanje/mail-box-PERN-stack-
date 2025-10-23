import cron from "node-cron";
import { Op } from "sequelize";
import models from "../models/index.js";
const { Mail, User } = models;

// Run every minute
cron.schedule("* * * * *", async () => {
  console.log("📅 Scheduler started...");

  const now = new Date();

  try {
    const scheduledMails = await Mail.findAll({
      where: {
        status: "scheduled",
        is_draft: false,
        sent_at: { [Op.lte]: now },
      },
    });

    for (const mail of scheduledMails) {
      mail.status = "sent";
      await mail.save();

      console.log(
        `✅ Scheduled mail sent to ${
          mail.receiver_email
        } at ${now.toISOString()}`
      );
    }
  } catch (err) {
    console.error("⛔ Scheduler error:", err.message);
  }
});

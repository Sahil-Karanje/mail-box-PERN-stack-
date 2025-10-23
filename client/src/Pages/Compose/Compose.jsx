import React, { useEffect, useState } from "react";
import api from "../../utils/api";
import { FiSend, FiPaperclip, FiTrash2 } from "react-icons/fi";
import "./Compose.css";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";

const Compose = () => {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [scheduleTime, setScheduleTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const location = useLocation();
  const draft = location.state?.draft;

  useEffect(() => {
    if (draft) {
      setTo(draft.to || "");
      setSubject(draft.subject || "");
      setBody(draft.body || "");
    }
  }, [draft]);

  const handleFileChange = (e) => {
    setAttachments(Array.from(e.target.files));
  };

  const handleSend = async () => {
    if (!to || !subject || !body) {
      setMessage("To, subject, and body are required.");
      toast.warning("To, subject, and body are required.");
      return;
    }

    if (scheduleTime && new Date(scheduleTime) <= new Date()) {
      setMessage("Scheduled time must be in the future.");
      toast.warning("Scheduled time must be in the future.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("to", to);
      formData.append("subject", subject);
      formData.append("body", body);
      formData.append("is_draft", false);
      formData.append("status", scheduleTime ? "scheduled" : "sent");
      if (scheduleTime) {
        formData.append("sent_at", new Date(scheduleTime).toISOString());
      }

      attachments.forEach((file) => {
        formData.append("attachments", file);
      });

      await api.post("/mails/send", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage(scheduleTime ? "Mail scheduled successfully." : "Mail sent successfully.");
      toast.success(scheduleTime ? "Mail scheduled successfully." : "Mail sent successfully.");
      resetForm();
    } catch (err) {
      console.error("Send error:", err);
      setMessage("Failed to send mail.");
      toast.error("Failed to send mail.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!to && !subject && !body) {
      setMessage("Cannot save empty draft.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("to", to);
      formData.append("subject", subject);
      formData.append("body", body);
      formData.append("is_draft", true);

      attachments.forEach((file) => {
        formData.append("attachments", file);
      });

      await api.post("/mails/send", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("Draft saved.");
    } catch (err) {
      console.error("Draft save error:", err);
      setMessage("Failed to save draft.");
    } finally {
      setLoading(false);
    }
  };

  const handleTrash = () => {
    resetForm();
    setMessage("");
  };

  const resetForm = () => {
    setTo("");
    setSubject("");
    setBody("");
    setAttachments([]);
    setScheduleTime("");
  };

  return (
    <div className="compose-wrapper page-content">
      <div className="compose-header">
        <input
          type="email"
          placeholder="To"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>

      <textarea
        className="compose-body"
        placeholder="Write your message..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />

      <div className="schedule-section">
        <label htmlFor="schedule_input">
          Scheduled mail <span title="Mail will be sent automatically at this time">🛈</span>
        </label>
        <input
          type="datetime-local"
          id="schedule_input"
          value={scheduleTime}
          onChange={(e) => setScheduleTime(e.target.value)}
          className="schedule-input"
          title="Schedule time"
        />
      </div>

      <div className="compose-footer">
        <div style={{ display: "flex" }}>
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={loading || (scheduleTime && new Date(scheduleTime) <= new Date())}
            style={{ marginRight: "5px" }}
          >
            <FiSend /> {loading ? "Sending..." : "Send"}
          </button>
          <button className="send-btn" onClick={handleSaveDraft} disabled={loading}>
            Save Draft
          </button>
        </div>

        <div className="action-icons">
          <label className="attachment-label">
            <FiPaperclip title="Attach file" />
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </label>
          <FiTrash2 title="Discard draft" onClick={handleTrash} />
        </div>
      </div>

      {attachments.length > 0 && (
        <div className="attachment-preview">
          <strong>Attachments:</strong>
          <ul>
            {attachments.map((file, idx) => (
              <li key={idx}>{file.name}</li>
            ))}
          </ul>
        </div>
      )}

      {message && <div className="status-message">{message}</div>}
    </div>
  );
};

export default Compose;

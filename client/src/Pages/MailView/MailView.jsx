import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../utils/api";
import { FaStar, FaRegStar, FaShareSquare } from "react-icons/fa";
import "./MailView.css";

const MailView = () => {
  const { id } = useParams();
  const [mail, setMail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForwardBox, setShowForwardBox] = useState(false);
  const [forwardEmail, setForwardEmail] = useState("");
  const [message, setMessage] = useState("");

  const fetchMail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/mails/${id}`);
      setMail(res.data);
    } catch (err) {
      console.error("Mail fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMail();
  }, [id]);

  const toggleStar = async (id) => {
    try {
      await api.put(`/mails/star/${id}`);
      fetchMail();
    } catch (error) {
      console.log(error);
    }
  };

  const handleForward = async () => {
    if (!forwardEmail.trim()) return;

    try {
      const formData = new FormData();
      formData.append("to", forwardEmail);
      formData.append("subject", `Fwd: ${mail.subject}`);
      formData.append("body", mail.body);
      formData.append("is_forwarded", true);
      formData.append("forwarded_from", mail.sender?.email || "");

      if (mail.attachments?.length > 0) {
        mail.attachments.forEach((filename) => {
          formData.append("attachments", filename); // send as metadata
        });
      }

      await api.post("/mails/send", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setShowForwardBox(false);
      setForwardEmail("");
      setMessage("Mail forwarded successfully.");
    } catch (err) {
      console.error("Forward error:", err);
      setMessage("Failed to forward mail.");
    }
  };

  if (loading) return <div className="mailview-loading">Loading message...</div>;
  if (!mail) return <div className="mailview-empty">Message not found</div>;

  const senderName = mail.sender?.Name || mail.sender?.email || "Unknown";
  const senderEmail = mail.sender?.email || "unknown@mail.com";
  const sentTime = new Date(mail.sent_at).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="mailview-container page-content">
      <div className="mailview-header">
        <div className="mailview-subject-row">
          <h1 className="mailview-subject">{mail.subject}</h1>
          <div className="mailview-star" onClick={() => toggleStar(mail.id)}>
            {mail.is_starred ? <FaStar color="#facc15" /> : <FaRegStar />}
          </div>
        </div>

        <div className="mailview-meta">
          <div className="mailview-avatar">
            {senderName.charAt(0).toUpperCase()}
          </div>
          <div className="mailview-sender">
            <span className="sender-name">{senderName}</span>
            <span className="sender-email">&lt;{senderEmail}&gt;</span>
            <span className="mailview-time">{sentTime}</span>
          </div>
        </div>
      </div>

      <div className="mailview-body">
        {!mail.is_forwarded && <p>{mail.body}</p>}

        {!mail.is_forwarded && mail.attachments?.length > 0 && (
          <div className="mailview-attachments">
            <h4>Attachments</h4>
            <ul>
              {mail.attachments.map((file, index) => (
                <li key={index}>
                  <a
                    href={`http://localhost:5000/uploads/${file}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {file}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {mail.is_forwarded && (
          <div className="forwarded-block">
            <h4>Forwarded Message</h4>
            <div className="forwarded-meta">
              <strong>From:</strong> {mail.forwarded_from}<br />
              <strong>To:</strong> {mail.receiver_email}<br />
              <strong>Subject:</strong> {mail.subject}<br />
              <strong>Date:</strong>{" "}
              {new Date(mail.sent_at).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>
            <div className="forwarded-body">
              <p>{mail.body}</p>
              {mail.attachments?.length > 0 && (
                <div className="mailview-attachments">
                  <h4>Attachments</h4>
                  <ul>
                    {mail.attachments.map((file, idx) => (
                      <li key={idx}>
                        <a
                          href={`http://localhost:5000/uploads/${file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {file}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mailview-actions">
        <button className="action-btn" onClick={() => setShowForwardBox(true)}>
          <FaShareSquare /> Forward
        </button>
      </div>

      {showForwardBox && (
        <div className="forward-box">
          <h4>Forward to:</h4>
          <input
            type="email"
            placeholder="Recipient email"
            value={forwardEmail}
            onChange={(e) => setForwardEmail(e.target.value)}
          />
          <div className="forward-actions">
            <button onClick={handleForward}>Send</button>
            <button onClick={() => setShowForwardBox(false)}>Cancel</button>
          </div>
        </div>
      )}

      {message && <div className="status-message">{message}</div>}

      <div className="mailview-footer">
        <span>This message was sent to {mail.receiver_email}</span>
      </div>
    </div>
  );
};

export default MailView;

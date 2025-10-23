import React, { useEffect, useState } from "react";
import "./Inbox.css";
import { FaStar, FaRegStar, FaSyncAlt } from "react-icons/fa";
import api from "../../utils/api";
import { useNavigate } from "react-router-dom";

const Inbox = ({ searchResults }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const res = await api.get("/mails/inbox");
      const formatted = res.data.map((mail) => ({
        id: mail.id,
        sender: mail.sender?.Name || mail.sender?.email || "Unknown",
        subject: mail.subject,
        preview: mail.body.slice(0, 60) + "...",
        time: new Date(mail.sent_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        starred: mail.is_starred,
      }));
      setEmails(formatted);
    } catch (err) {
      console.error("Inbox fetch error:", err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (!searchResults || searchResults.length === 0) {
      fetchEmails(); 
    } else {
      const formatted = searchResults.map((mail) => ({
        id: mail.id,
        sender: mail.sender?.Name || mail.sender?.email || "Unknown",
        subject: mail.subject,
        preview: mail.body.slice(0, 60) + "...",
        time: new Date(mail.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        starred: mail.is_starred,
      }));
      setEmails(formatted);
    }
  }, [searchResults]);


  const toggleStar = async (id) => {
    setEmails((prev) =>
      prev.map((mail) =>
        mail.id === id ? { ...mail, starred: !mail.starred } : mail
      )
    );

    try {
      await api.put(`/mails/star/${id}`);
    } catch (error) {
      console.log(error)
    }
  };

  const handleMailView = async (id) => {
    navigate(`/mail/${id}`)
  }

  return (
    <div className="inbox-container page-content">
      <div className="inbox-header">
        <h2>Inbox</h2>
        <button className="refresh-btn" onClick={fetchEmails}>
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading emails...</div>
      ) : emails.length === 0 ? (
        <div className="no-mails">No emails found</div>
      ) : (
        <div className="mail-list">
          {emails.map((mail) => (
            <div className="mail-item" key={mail.id} onClick={() => handleMailView(mail.id)}>
              <div
                className="star-icon"
                onClick={() => toggleStar(mail.id)}
                title={mail.starred ? "Unstar" : "Star"}
              >
                {mail.starred ? <FaStar color="#facc15" /> : <FaRegStar />}
              </div>
              <div className="mail-info">
                <div className="mail-top">
                  <span className="mail-sender">{mail.sender}</span>
                  <span className="mail-time">{mail.time}</span>
                </div>
                <div className="mail-bottom">
                  <span className="mail-subject">{mail.subject}</span> -{" "}
                  <span className="mail-preview">{mail.preview}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Inbox;

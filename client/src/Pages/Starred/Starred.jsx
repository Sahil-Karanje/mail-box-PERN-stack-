import { useEffect, useState } from "react";
import "../Inbox/Inbox.css";
import { FaStar, FaRegStar, FaSyncAlt } from "react-icons/fa";
import api from "../../utils/api";
import { useNavigate } from "react-router-dom";

const Starred = ({ searchResults }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchStarredMails = async () => {
    setLoading(true);
    try {
      const res = await api.get("/mails/inbox");
      const filtered = res.data.filter((mail) => mail.is_starred);
      const formatted = filtered.map((mail) => ({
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
    } catch (err) {
      console.error("Starred fetch error:", err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (!searchResults || searchResults.length === 0) {
      fetchStarredMails();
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

  const handleMailView = async (id) => {
    navigate(`/mail/${id}`)
  }

  return (
    <div className="inbox-container page-content">
      <div className="inbox-header">
        <h2>Starred Mails</h2>
        <button className="refresh-btn" onClick={fetchStarredMails}>
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading starred mails...</div>
      ) : emails.length === 0 ? (
        <div className="no-mails">No starred mails found</div>
      ) : (
        <div className="mail-list">
          {emails.map((mail) => (
            <div className="mail-item" key={mail.id} onClick={() => handleMailView(mail.id)}>
              <div className="star-icon" title="Starred">
                <FaStar color="#facc15" />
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

export default Starred;

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Inbox/Inbox.css";
import { FaStar, FaRegStar, FaSyncAlt } from "react-icons/fa";
import api from "../../utils/api";

const Drafts = () => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/mails/drafts");
      const formatted = res.data.map((mail) => ({
        id: mail.id,
        to: mail.receiver_email,
        subject: mail.subject,
        body: mail.body,
        time: new Date(mail.updatedAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        starred: mail.is_starred,
      }));
      setEmails(formatted);
    } catch (err) {
      console.error("Drafts fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrafts();
  }, []);

  const toggleStar = (id) => {
    setEmails((prev) =>
      prev.map((mail) =>
        mail.id === id ? { ...mail, starred: !mail.starred } : mail
      )
    );
  };

  const openDraft = (mail) => {
    navigate("/compose", { state: { draft: mail } });
  };

  return (
    <div className="inbox-container page-content">
      <div className="inbox-header">
        <h2>Drafts</h2>
        <button className="refresh-btn" onClick={fetchDrafts}>
          <FaSyncAlt /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading drafts...</div>
      ) : emails.length === 0 ? (
        <div className="no-mails">No drafts found</div>
      ) : (
        <div className="mail-list">
          {emails.map((mail) => (
            <div className="mail-item" key={mail.id} onClick={() => openDraft(mail)}>
              <div
                className="star-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleStar(mail.id);
                }}
                title={mail.starred ? "Unstar" : "Star"}
              >
                {mail.starred ? <FaStar color="#facc15" /> : <FaRegStar />}
              </div>
              <div className="mail-info">
                <div className="mail-top">
                  <span className="mail-sender">{mail.to}</span>
                  <span className="mail-time">{mail.time}</span>
                </div>
                <div className="mail-bottom">
                  <span className="mail-subject">{mail.subject}</span> -{" "}
                  <span className="mail-preview">{mail.body.slice(0, 60)}...</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Drafts;

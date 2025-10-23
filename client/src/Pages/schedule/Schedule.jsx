import { useEffect, useState } from "react";
import api from "../../utils/api";
import "./Schedule.css";
import { useNavigate } from "react-router-dom";
import { FaClock, FaSyncAlt } from "react-icons/fa";

const Schedule = () => {
    const [scheduledMails, setScheduledMails] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const fetchScheduled = async () => {
        setLoading(true);
        try {
            const res = await api.get("/mails/scheduled");
            setScheduledMails(res.data);
        } catch (err) {
            console.error("Scheduled fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchScheduled();
    }, []);

    const handleView = (id) => {
        navigate(`/mail/${id}`);
    };

    return (
        <div className="schedule-container page-content">
            <div className="schedule-header">
                <h2><FaClock /> Scheduled Mails</h2>
                <button className="refresh-btn" onClick={fetchScheduled}>
                    <FaSyncAlt /> Refresh
                </button>
            </div>

            {loading ? (
                <div className="loading">Loading scheduled mails...</div>
            ) : scheduledMails.length === 0 ? (
                <div className="no-mails">No scheduled mails found</div>
            ) : (
                <div className="mail-list">
                    {scheduledMails.map((mail) => (
                        <div className="mail-item" key={mail.id} onClick={() => handleView(mail.id)}>
                            <div className="mail-info">
                                <div className="mail-top">
                                    <span className="mail-sender">{mail.receiver_email}</span>
                                    <span className="mail-time">
                                        Scheduled for:{" "}
                                        {new Date(mail.sent_at).toLocaleString("en-IN", {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        })}
                                    </span>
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

export default Schedule;

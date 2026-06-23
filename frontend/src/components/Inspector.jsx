import { Bell } from 'lucide-react';

export default function Inspector({ notifications, board, onMarkRead }) {
  return (
    <aside className="inspector">
      <section className="panel">
        <h2><Bell size={18} />Notifications</h2>
        {notifications.length > 0 && (
          <button className="btn" onClick={onMarkRead} style={{ width: '100%' }}>
            Mark all read
          </button>
        )}
        {notifications.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>No notifications.</p>
        ) : (
          notifications.map((item) => (
            <div className={`notification-item ${item.read ? '' : 'unread'}`} key={item._id}>
              {item.message}
              <small>{new Date(item.createdAt).toLocaleString()}</small>
            </div>
          ))
        )}
      </section>

      <section className="panel">
        <h2>Activity</h2>
        {(board?.project?.activity?.length || 0) === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>No recent activity.</p>
        ) : (
          (board?.project?.activity || []).slice().reverse().map((item) => (
            <div className="activity-item" key={item._id}>
              <b>{item.actor?.name || 'System'}</b> {item.message}
              <small>{new Date(item.at).toLocaleString()}</small>
            </div>
          ))
        )}
      </section>
    </aside>
  );
}

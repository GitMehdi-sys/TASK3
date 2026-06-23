import { useState } from 'react';
import { X } from 'lucide-react';

export default function TaskModal({ task, columns, members, setModal, saveTask, api, reload }) {
  const [commentError, setCommentError] = useState('');

  async function handleComment(e) {
    e.preventDefault();
    setCommentError('');
    try {
      const body = new FormData(e.currentTarget).get('body');
      await api(`/tasks/${task._id}/comments`, { method: 'POST', body: { body } });
      await reload();
    } catch (err) {
      setCommentError(err.message);
    }
  }

  async function handleAddCheck(e) {
    e.preventDefault();
    try {
      const text = new FormData(e.currentTarget).get('text');
      await api(`/tasks/${task._id}/checklist`, { method: 'POST', body: { text } });
      await reload();
    } catch (err) {
      // ignore
    }
  }

  return (
    <div className="modal-overlay" onClick={() => setModal(null)}>
      <div className="dialog task-dialog" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={() => setModal(null)}><X size={18} /></button>

        <form className="form-grid" onSubmit={(e) => saveTask(e, task._id)}>
          <h2>{task.title}</h2>
          <input name="title" defaultValue={task.title} required />
          <textarea name="description" defaultValue={task.description} />
          <select name="priority" defaultValue={task.priority}>
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <input name="dueDate" type="date" defaultValue={task.dueDate?.slice(0, 10)} />
          <select name="assignee" defaultValue={task.assignee?._id}>
            {members.map((m) => (
              <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
            ))}
          </select>
          <select name="columnId" defaultValue={task.columnId}>
            {columns.map((col) => (
              <option key={col._id} value={col._id}>{col.name}</option>
            ))}
          </select>
          <input name="estimate" type="number" min="1" max="40" defaultValue={task.estimate || 3} />
          <input name="tags" defaultValue={task.tags?.join(', ') || ''} />
          <button className="btn btn-primary form-full">Save changes</button>
        </form>

        <div className="detail-grid">
          <section>
            <h3>Comments</h3>
            {(task.comments?.length || 0) === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: 13 }}>No comments yet.</p>
            ) : (
              task.comments?.map((item) => (
                <div className="comment-item" key={item._id}>
                  <b>{item.user?.name}</b>
                  <p>{item.body}</p>
                  <small>{new Date(item.at).toLocaleString()}</small>
                </div>
              ))
            )}
            {commentError && (
              <p style={{ color: 'var(--red)', fontSize: 12, margin: '4px 0' }}>{commentError}</p>
            )}
            <form onSubmit={handleComment} className="inline-form">
              <input name="body" placeholder="Add comment" required />
              <button type="submit">Comment</button>
            </form>
          </section>

          <section>
            <h3>Checklist</h3>
            {(task.checklist?.length || 0) === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: 13 }}>No checklist items.</p>
            ) : (
              task.checklist?.map((item) => (
                <label className="checklist-item" key={item._id}>
                  <input type="checkbox" checked={item.done || false} readOnly />
                  {item.text}
                </label>
              ))
            )}
            <form onSubmit={handleAddCheck} className="inline-form">
              <input name="text" placeholder="Checklist item" required />
              <button type="submit">Add</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

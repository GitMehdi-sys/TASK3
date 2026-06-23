import { initials } from '../lib/utils';

export default function TaskCard({ task, setDragging, open }) {
  const done = task.checklist?.filter((item) => item.done).length || 0;
  const total = task.checklist?.length || 0;
  const progress = total ? Math.round((done / total) * 100) : 0;
  const overdue = task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <article
      className="task-card"
      draggable
      onDragStart={() => setDragging(task._id)}
      onDragEnd={() => setDragging('')}
    >
      <div className="task-top">
        <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
        <span className="avatar" style={{ background: task.assignee?.avatarColor }}>
          {task.assignee?.name ? initials(task.assignee.name) : '?'}
        </span>
      </div>
      <h3>{task.title}</h3>
      <p>{task.description || 'No description yet.'}</p>
      {task.tags?.length > 0 && (
        <div className="tags-row">
          {task.tags.map((tag) => (
            <span className="tag-badge" key={tag}>{tag}</span>
          ))}
        </div>
      )}
      {total > 0 && (
        <div className="progress-bar">
          <span style={{ width: `${progress}%` }} />
        </div>
      )}
      <div className="task-bottom">
        <small>{done}/{total} checklist</small>
        <small className={overdue ? 'overdue' : ''}>
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
        </small>
      </div>
      <button className="open-btn" onClick={open}>Open</button>
    </article>
  );
}

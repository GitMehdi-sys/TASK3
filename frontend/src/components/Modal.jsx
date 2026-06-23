import { X } from 'lucide-react';
import AuthForm from './AuthForm';
import TaskModal from './TaskModal';

export default function Modal({
  modal, setModal, login, createProject, createTask, saveTask,
  invite, board, user, api, reload, setToken, setUser
}) {
  const members = board?.project?.members || [];
  const columns = board?.project?.columns || [];

  if (modal === 'account') {
    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <div className="dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
          <button className="close-btn" onClick={() => setModal(null)}><X size={18} /></button>
          {user ? (
            <div style={{ display: 'grid', gap: 12, textAlign: 'center', padding: '20px 0' }}>
              <h2>{user.name}</h2>
              <p style={{ color: 'var(--muted)' }}>{user.email}</p>
              <button
                className="btn"
                onClick={() => {
                  localStorage.removeItem('ca_pm_token');
                  setToken('');
                  setUser(null);
                  setModal('account');
                }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="auth-grid">
              <AuthForm
                title="Sign in"
                mode="login"
                onSubmit={login}
                defaults={{ email: 'demo@codealpha.dev', password: 'demo12345' }}
              />
              <AuthForm title="Create account" mode="register" onSubmit={login} />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (modal === 'project') {
    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <form className="dialog form" onSubmit={createProject} onClick={(e) => e.stopPropagation()}
          style={{ maxWidth: 480 }}>
          <button type="button" className="close-btn" onClick={() => setModal(null)}><X size={18} /></button>
          <h2>New project</h2>
          <input name="name" placeholder="Project name" required />
          <textarea name="description" placeholder="Description" />
          <button className="btn btn-primary">Create project</button>
        </form>
      </div>
    );
  }

  if (modal === 'invite') {
    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <form className="dialog form" onSubmit={invite} onClick={(e) => e.stopPropagation()}
          style={{ maxWidth: 480 }}>
          <button type="button" className="close-btn" onClick={() => setModal(null)}><X size={18} /></button>
          <h2>Add member</h2>
          <input name="email" type="email" placeholder="Member email" defaultValue="mina@codealpha.dev" required />
          <button className="btn btn-primary">Add member</button>
        </form>
      </div>
    );
  }

  if (modal === 'task') {
    return (
      <div className="modal-overlay" onClick={() => setModal(null)}>
        <form className="dialog form-grid" onSubmit={createTask} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="close-btn" onClick={() => setModal(null)}><X size={18} /></button>
          <h2>New task</h2>
          <input name="title" placeholder="Task title" required />
          <textarea name="description" placeholder="Description" />
          <select name="priority">
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <input name="dueDate" type="date" />
          <select name="assignee">
            {members.map((m) => (
              <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
            ))}
          </select>
          <select name="columnId">
            {columns.map((col) => (
              <option key={col._id} value={col._id}>{col.name}</option>
            ))}
          </select>
          <input name="estimate" type="number" min="1" max="40" defaultValue={3} />
          <input name="tags" placeholder="Tags, comma separated" />
          <button className="btn btn-primary form-full">Create task</button>
        </form>
      </div>
    );
  }

  if (modal?.task) {
    return (
      <TaskModal
        task={modal.task}
        columns={columns}
        members={members}
        setModal={setModal}
        saveTask={saveTask}
        api={api}
        reload={reload}
      />
    );
  }

  return null;
}

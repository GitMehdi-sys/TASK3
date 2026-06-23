import { Plus, Columns3, UserPlus, Search } from 'lucide-react';

export default function Topbar({ projects, selectedProjectId, onChangeProject, query, onSearch, user, onModal }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-icon">CA</span>
        <div className="brand-text">
          <strong>CodeAlpha Projects</strong>
          <small>MERN Task 3</small>
        </div>
      </div>
      <select
        className="project-select"
        value={selectedProjectId}
        onChange={(e) => onChangeProject(e.target.value)}
      >
        {projects.map((p) => (
          <option key={p._id} value={p._id}>{p.name}</option>
        ))}
      </select>
      <label className="search">
        <Search size={18} />
        <input
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search tasks, tags, assignees"
        />
      </label>
      <div className="actions">
        <button className="btn" onClick={() => onModal('project')}>
          <Plus size={18} />Project
        </button>
        <button className="btn" onClick={() => onModal('task')}>
          <Columns3 size={18} />Task
        </button>
        <button className="btn" onClick={() => onModal('invite')}>
          <UserPlus size={18} />Member
        </button>
        <button className="btn" onClick={() => onModal('account')}>
          {user ? user.name.split(' ')[0] : 'Account'}
        </button>
      </div>
    </header>
  );
}

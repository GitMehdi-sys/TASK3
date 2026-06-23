export default function Sidebar({ projects, selectedProjectId, onSelectProject, board, members, initials }) {
  return (
    <aside className="sidebar">
      <section className="panel">
        <h2>Workspaces</h2>
        {projects.map((project) => (
          <button
            className={`project-item ${project._id === selectedProjectId ? 'active' : ''}`}
            key={project._id}
            onClick={() => onSelectProject(project._id)}
          >
            <strong>{project.name}</strong>
            <small>
              {project.taskCount || 0} tasks &middot; {project.memberCount || 0} members
              {project.mine ? ` \u00b7 ${project.mine} mine` : ''}
            </small>
          </button>
        ))}
      </section>

      {board && (
        <section className="panel stats-panel">
          <h2>Metrics</h2>
          {Object.entries(board.stats || {}).map(([key, value]) => (
            <div className="stat-card" key={key}>
              <b>{value}</b>
              <small>{key}</small>
            </div>
          ))}
        </section>
      )}

      <section className="panel">
        <h2>Members</h2>
        {members().length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>No members yet.</p>
        ) : (
          members().map((member) => (
            <div className="member-row" key={member.user._id}>
              <span className="avatar" style={{ background: member.user.avatarColor }}>
                {initials(member.user.name)}
              </span>
              <div>
                <strong>{member.user.name}</strong>
                <small>{member.role} - {member.user.title}</small>
              </div>
            </div>
          ))
        )}
      </section>
    </aside>
  );
}

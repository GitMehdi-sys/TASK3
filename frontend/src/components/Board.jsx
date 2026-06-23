import Column from './Column';

export default function Board({ board, query, dragging, onDrop, setDragging, onOpen, onSync }) {
  function tasksFor(columnId) {
    const text = query.toLowerCase();
    return (board?.tasks || [])
      .filter((task) => String(task.columnId) === String(columnId))
      .filter((task) => !text ||
        [task.title, task.description, task.priority, task.assignee?.name, ...(task.tags || [])]
          .join(' ').toLowerCase().includes(text)
      )
      .sort((a, b) => b.position - a.position);
  }

  return (
    <section className="board-wrap">
      <div className="board-head">
        <div>
          <h1>{board?.project?.name || 'Project board'}</h1>
          <p>{board?.project?.description}</p>
        </div>
        <button className="btn" onClick={onSync}>Sync</button>
      </div>
      <div className="board">
        {(board?.project?.columns || []).map((column) => (
          <Column
            key={column._id}
            column={column}
            tasks={tasksFor(column._id)}
            dragging={dragging}
            onDrop={onDrop}
            setDragging={setDragging}
            onOpen={onOpen}
          />
        ))}
      </div>
    </section>
  );
}

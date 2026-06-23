import TaskCard from './TaskCard';
import { ClipboardList } from 'lucide-react';

export default function Column({ column, tasks, dragging, onDrop, setDragging, onOpen, initials }) {
  return (
    <section
      className="column"
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => dragging && onDrop(dragging, column._id)}
    >
      <div className="column-header">
        <h2>
          <span style={{ color: column.color }}>&bull;</span>
          {' '}{column.name}
        </h2>
        <small>{tasks.length} / {column.limit}</small>
      </div>
      <div className="cards">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <ClipboardList size={32} />
            <p>No tasks</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              setDragging={setDragging}
              open={() => onOpen(task)}
            />
          ))
        )}
      </div>
    </section>
  );
}

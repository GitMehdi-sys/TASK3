import Project from '../models/Project.js';

export function registerSockets(io) {
  io.on('connection', (socket) => {
    socket.on('project:join', async (projectId) => {
      const project = await Project.findOne({ _id: projectId, 'members.user': socket.user._id }).select('_id');
      if (project) socket.join(String(project._id));
    });

    socket.on('project:leave', (projectId) => {
      socket.leave(String(projectId));
    });
  });
}

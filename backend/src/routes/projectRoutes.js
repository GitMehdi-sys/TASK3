import express from 'express';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

function defaultColumns() {
  return [
    { name: 'Backlog', color: '#64748b', limit: 8 },
    { name: 'In Progress', color: '#2563eb', limit: 4 },
    { name: 'Review', color: '#b7791f', limit: 3 },
    { name: 'Done', color: '#0f766e', limit: 99 }
  ];
}

async function getProjectForUser(projectId, userId) {
  return Project.findOne({ _id: projectId, 'members.user': userId })
    .populate('members.user', 'name email title avatarColor')
    .populate('activity.actor', 'name email title avatarColor');
}

async function notifyMembers(project, actorId, message) {
  const docs = project.members
    .map((member) => String(member.user._id || member.user))
    .filter((userId) => userId !== String(actorId))
    .map((userId) => ({ user: userId, project: project._id, message }));
  if (docs.length) await Notification.insertMany(docs);
}

function emitBoard(req, projectId, reason) {
  req.app.get('io').to(String(projectId)).emit('board:changed', { projectId: String(projectId), reason });
}

router.get('/', protect, async (req, res, next) => {
  try {
    const projects = await Project.find({ 'members.user': req.user._id }).sort({ updatedAt: -1 }).lean();
    const taskCounts = await Task.aggregate([
      { $match: { project: { $in: projects.map((project) => project._id) } } },
      { $group: { _id: '$project', total: { $sum: 1 }, mine: { $sum: { $cond: [{ $eq: ['$assignee', req.user._id] }, 1, 0] } } } }
    ]);
    const counts = new Map(taskCounts.map((item) => [String(item._id), item]));
    res.json({
      projects: projects.map((project) => ({
        ...project,
        taskCount: counts.get(String(project._id))?.total || 0,
        mine: counts.get(String(project._id))?.mine || 0,
        memberCount: project.members.length
      }))
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (name.length < 3) return res.status(400).json({ message: 'Project name is too short.' });
    const project = await Project.create({
      name,
      description: req.body.description || '',
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'Owner' }],
      columns: defaultColumns(),
      activity: [{ actor: req.user._id, message: 'created the project' }]
    });
    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const project = await getProjectForUser(req.params.id, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    const tasks = await Task.find({ project: project._id })
      .populate('assignee createdBy comments.user', 'name email title avatarColor')
      .sort({ position: -1 })
      .lean();
    const doneColumn = project.columns.find((column) => column.name.toLowerCase() === 'done');
    const openTasks = tasks.filter((task) => String(task.columnId) !== String(doneColumn?._id));
    res.json({
      project,
      tasks,
      stats: {
        total: tasks.length,
        open: openTasks.length,
        done: tasks.length - openTasks.length,
        mine: openTasks.filter((task) => String(task.assignee?._id) === String(req.user._id)).length,
        overdue: openTasks.filter((task) => task.dueDate && new Date(task.dueDate) < new Date()).length,
        points: openTasks.reduce((sum, task) => sum + Number(task.estimate || 0), 0)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/members', protect, async (req, res, next) => {
  try {
    const project = await getProjectForUser(req.params.id, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
    if (!user) return res.status(404).json({ message: 'No user exists with that email.' });
    if (!project.members.some((member) => String(member.user._id) === String(user._id))) {
      project.members.push({ user: user._id, role: 'Contributor' });
      project.activity.push({ actor: req.user._id, message: `added ${user.name} to the project` });
      await project.save();
      await notifyMembers(project, req.user._id, `${user.name} joined ${project.name}`);
      emitBoard(req, project._id, 'member-added');
    }
    res.json({ project });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/tasks', protect, async (req, res, next) => {
  try {
    const project = await getProjectForUser(req.params.id, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found.' });
    const title = String(req.body.title || '').trim();
    if (title.length < 3) return res.status(400).json({ message: 'Task title is too short.' });
    const column = project.columns.id(req.body.columnId) || project.columns[0];
    const memberIds = project.members.map((member) => String(member.user._id));
    const task = await Task.create({
      project: project._id,
      columnId: column._id,
      title,
      description: req.body.description || '',
      priority: req.body.priority || 'Medium',
      dueDate: req.body.dueDate || undefined,
      assignee: memberIds.includes(String(req.body.assignee)) ? req.body.assignee : req.user._id,
      createdBy: req.user._id,
      tags: String(req.body.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 6),
      estimate: Math.max(1, Math.min(40, Number(req.body.estimate || 3))),
      position: Date.now()
    });
    project.activity.push({ actor: req.user._id, message: `created "${task.title}"` });
    await project.save();
    await notifyMembers(project, req.user._id, `${req.user.name} created "${task.title}"`);
    emitBoard(req, project._id, 'task-created');
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

export default router;

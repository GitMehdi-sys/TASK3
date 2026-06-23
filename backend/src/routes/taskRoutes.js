import express from 'express';
import { protect } from '../middleware/auth.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

const router = express.Router();

async function loadTaskForUser(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) return {};
  const project = await Project.findOne({ _id: task.project, 'members.user': userId }).populate('members.user', 'name email title avatarColor');
  return { task, project };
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

router.patch('/:id', protect, async (req, res, next) => {
  try {
    const { task, project } = await loadTaskForUser(req.params.id, req.user._id);
    if (!task || !project) return res.status(404).json({ message: 'Task not found.' });
    const beforeColumn = String(task.columnId);
    if (typeof req.body.title === 'string' && req.body.title.trim().length >= 3) task.title = req.body.title.trim();
    if (typeof req.body.description === 'string') task.description = req.body.description.trim();
    if (project.columns.id(req.body.columnId)) task.columnId = req.body.columnId;
    if (project.members.some((member) => String(member.user._id) === String(req.body.assignee))) task.assignee = req.body.assignee;
    if (['Critical', 'High', 'Medium', 'Low'].includes(req.body.priority)) task.priority = req.body.priority;
    if (typeof req.body.dueDate === 'string') task.dueDate = req.body.dueDate || undefined;
    if (typeof req.body.estimate !== 'undefined') task.estimate = Math.max(1, Math.min(40, Number(req.body.estimate || 1)));
    if (typeof req.body.position !== 'undefined') task.position = Number(req.body.position) || Date.now();
    if (typeof req.body.tags === 'string') task.tags = req.body.tags.split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 6);
    await task.save();
    project.activity.push({ actor: req.user._id, message: beforeColumn !== String(task.columnId) ? `moved "${task.title}"` : `updated "${task.title}"` });
    await project.save();
    await notifyMembers(project, req.user._id, `${req.user.name} updated "${task.title}"`);
    emitBoard(req, project._id, 'task-updated');
    res.json({ task });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/comments', protect, async (req, res, next) => {
  try {
    const { task, project } = await loadTaskForUser(req.params.id, req.user._id);
    if (!task || !project) return res.status(404).json({ message: 'Task not found.' });
    const body = String(req.body.body || '').trim();
    if (body.length < 2) return res.status(400).json({ message: 'Comment is too short.' });
    task.comments.push({ user: req.user._id, body });
    await task.save();
    project.activity.push({ actor: req.user._id, message: `commented on "${task.title}"` });
    await project.save();
    await notifyMembers(project, req.user._id, `${req.user.name} commented on "${task.title}"`);
    emitBoard(req, project._id, 'comment-added');
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/checklist', protect, async (req, res, next) => {
  try {
    const { task, project } = await loadTaskForUser(req.params.id, req.user._id);
    if (!task || !project) return res.status(404).json({ message: 'Task not found.' });
    if (req.body.text) task.checklist.push({ text: String(req.body.text).trim(), done: false });
    if (req.body.itemId) {
      const item = task.checklist.id(req.body.itemId);
      if (item) item.done = Boolean(req.body.done);
    }
    await task.save();
    project.activity.push({ actor: req.user._id, message: `updated checklist on "${task.title}"` });
    await project.save();
    emitBoard(req, project._id, 'checklist-updated');
    res.json({ task });
  } catch (error) {
    next(error);
  }
});

export default router;

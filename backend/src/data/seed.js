import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

dotenv.config();

function due(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function seed() {
  await connectDB();
  await Promise.all([Notification.deleteMany(), Task.deleteMany(), Project.deleteMany(), User.deleteMany()]);

  const users = await User.insertMany([
    { name: 'CodeAlpha Lead', email: 'demo@codealpha.dev', passwordHash: new User({ password: 'demo12345' }).passwordHash, title: 'Product Lead', avatarColor: '#111827' },
    { name: 'Mina Designer', email: 'mina@codealpha.dev', passwordHash: new User({ password: 'demo12345' }).passwordHash, title: 'Designer', avatarColor: '#b7791f' },
    { name: 'Rami Engineer', email: 'rami@codealpha.dev', passwordHash: new User({ password: 'demo12345' }).passwordHash, title: 'Engineer', avatarColor: '#2563eb' }
  ]);

  const [lead, designer, engineer] = users;
  const project = await Project.create({
    name: 'Launch Command Center',
    description: 'A collaborative workspace for planning a polished product launch.',
    owner: lead._id,
    members: [
      { user: lead._id, role: 'Owner' },
      { user: designer._id, role: 'Manager' },
      { user: engineer._id, role: 'Contributor' }
    ],
    columns: [
      { name: 'Backlog', color: '#64748b', limit: 8 },
      { name: 'In Progress', color: '#2563eb', limit: 4 },
      { name: 'Review', color: '#b7791f', limit: 3 },
      { name: 'Done', color: '#0f766e', limit: 99 }
    ],
    activity: [
      { actor: lead._id, message: 'created the launch workspace' },
      { actor: engineer._id, message: 'started realtime board sync' }
    ]
  });

  const [backlog, progress, review, done] = project.columns;
  await Task.insertMany([
    {
      project: project._id,
      columnId: backlog._id,
      title: 'Map onboarding funnel',
      description: 'Audit the first-run journey and define activation milestones.',
      priority: 'High',
      dueDate: due(2),
      assignee: lead._id,
      createdBy: lead._id,
      tags: ['Research', 'Growth'],
      estimate: 5,
      checklist: [{ text: 'Review analytics events', done: true }, { text: 'Interview two new users', done: false }],
      comments: [{ user: designer._id, body: 'I added friction notes from the prototype review.' }]
    },
    {
      project: project._id,
      columnId: progress._id,
      title: 'Build realtime board sync',
      description: 'Keep open boards updated when teammates move cards or comment.',
      priority: 'Critical',
      dueDate: due(4),
      assignee: engineer._id,
      createdBy: lead._id,
      tags: ['Backend', 'Realtime'],
      estimate: 8,
      checklist: [{ text: 'Broadcast task changes', done: true }, { text: 'Refresh activity stream', done: false }]
    },
    {
      project: project._id,
      columnId: review._id,
      title: 'Design executive dashboard',
      description: 'Create a compact dashboard for risk, velocity, and blockers.',
      priority: 'Medium',
      dueDate: due(6),
      assignee: designer._id,
      createdBy: designer._id,
      tags: ['UI', 'Reporting'],
      estimate: 6,
      checklist: [{ text: 'Desktop layout', done: true }, { text: 'Mobile density check', done: true }]
    },
    {
      project: project._id,
      columnId: done._id,
      title: 'Set project operating rhythm',
      description: 'Define daily review, ownership rules, and release gates.',
      priority: 'Low',
      dueDate: due(-1),
      assignee: lead._id,
      createdBy: lead._id,
      tags: ['Process'],
      estimate: 3,
      checklist: [{ text: 'Write standup format', done: true }, { text: 'Publish release checklist', done: true }]
    }
  ]);

  await Notification.create({ user: lead._id, project: project._id, message: 'Critical task in progress: Build realtime board sync' });
  console.log('Seeded project manager database.');
  await mongoose.connection.close();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.connection.close();
  process.exit(1);
});

import { useState, useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';
import { createApi } from '../lib/api';
import { initials } from '../lib/utils';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import Board from './Board';
import Inspector from './Inspector';
import Modal from './Modal';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5003';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('ca_pm_token') || '');
  const api = useMemo(() => createApi(token), [token]);
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [board, setBoard] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [dragging, setDragging] = useState('');
  const [syncing, setSyncing] = useState(false);

  function flash(message, type) {
    setNotice({ message, type });
    setTimeout(() => setNotice(''), 2800);
  }

  async function loadMe() {
    if (!token) return;
    try {
      const data = await api('/auth/me');
      setUser(data.user);
      setNotifications(data.notifications || []);
    } catch {
      // ignore
    }
  }

  async function loadProjects() {
    try {
      const data = await api('/projects');
      const list = data.projects || [];
      setProjects(list);
      if (!selectedProjectId && list[0]) setSelectedProjectId(list[0]._id);
      return list;
    } catch (err) {
      flash(err.message, 'error');
      return [];
    }
  }

  async function loadBoard(projectId = selectedProjectId) {
    if (!projectId) return;
    setSyncing(true);
    try {
      const data = await api(`/projects/${projectId}`);
      setBoard(data);
    } catch (err) {
      flash(err.message, 'error');
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    if (!token) {
      setModal('account');
      return;
    }
    Promise.all([loadMe(), loadProjects()]).catch(() => {
      localStorage.removeItem('ca_pm_token');
      setToken('');
    });
  }, [token]);

  useEffect(() => {
    if (selectedProjectId) loadBoard(selectedProjectId);
  }, [selectedProjectId]);

  useEffect(() => {
    if (!token || !selectedProjectId) return;
    const socket = io(SOCKET_URL, { auth: { token } });
    socket.emit('project:join', selectedProjectId);
    socket.on('board:changed', (payload) => {
      if (payload.projectId === selectedProjectId) {
        loadBoard(selectedProjectId);
        loadMe();
      }
    });
    return () => socket.disconnect();
  }, [token, selectedProjectId]);

  async function login(payload, mode) {
    const data = await api(`/auth/${mode}`, { method: 'POST', body: payload });
    localStorage.setItem('ca_pm_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setModal(null);
    flash('Welcome!', 'success');
  }

  function members() {
    return board?.project?.members || [];
  }

  async function createProject(e) {
    e.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      const result = await api('/projects', { method: 'POST', body: data });
      setModal(null);
      await loadProjects();
      setSelectedProjectId(result.project._id);
      flash('Project created.', 'success');
    } catch (err) {
      flash(err.message, 'error');
    }
  }

  async function createTask(e) {
    e.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      await api(`/projects/${selectedProjectId}/tasks`, { method: 'POST', body: data });
      setModal(null);
      await loadProjects();
      await loadBoard();
      flash('Task created.', 'success');
    } catch (err) {
      flash(err.message, 'error');
    }
  }

  async function saveTask(e, taskId) {
    e.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      await api(`/tasks/${taskId}`, { method: 'PATCH', body: data });
      setModal(null);
      await loadProjects();
      await loadBoard();
      flash('Task updated.', 'success');
    } catch (err) {
      flash(err.message, 'error');
    }
  }

  async function moveTask(taskId, columnId) {
    try {
      await api(`/tasks/${taskId}`, {
        method: 'PATCH',
        body: { columnId, position: Date.now() }
      });
      await loadProjects();
      await loadBoard();
    } catch (err) {
      flash(err.message, 'error');
    }
  }

  async function invite(e) {
    e.preventDefault();
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget));
      await api(`/projects/${selectedProjectId}/members`, { method: 'POST', body: data });
      setModal(null);
      await loadBoard();
      flash('Member added.', 'success');
    } catch (err) {
      flash(err.message, 'error');
    }
  }

  return (
    <div className="app">
      <Topbar
        projects={projects}
        selectedProjectId={selectedProjectId}
        onChangeProject={setSelectedProjectId}
        query={query}
        onSearch={setQuery}
        user={user}
        onModal={setModal}
      />

      <main className="shell">
        <Sidebar
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
          board={board}
          members={members}
          initials={initials}
        />

        <Board
          board={board}
          query={query}
          dragging={dragging}
          onDrop={moveTask}
          setDragging={setDragging}
          onOpen={(task) => setModal({ task })}
          onSync={() => loadBoard()}
        />

        <Inspector
          notifications={notifications}
          board={board}
          onMarkRead={() => api('/notifications/read', { method: 'POST' }).then(loadMe)}
        />
      </main>

      {modal && (
        <Modal
          modal={modal}
          setModal={setModal}
          login={login}
          createProject={createProject}
          createTask={createTask}
          saveTask={saveTask}
          invite={invite}
          board={board}
          user={user}
          api={api}
          reload={() => loadBoard()}
          setToken={setToken}
          setUser={setUser}
        />
      )}
      {notice && (
        <div className={`toast ${notice.type || ''}`}>{notice.message}</div>
      )}
    </div>
  );
}

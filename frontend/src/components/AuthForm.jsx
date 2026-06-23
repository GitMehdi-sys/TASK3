import { useState } from 'react';

export default function AuthForm({ title, mode, onSubmit, defaults = {} }) {
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await onSubmit(Object.fromEntries(new FormData(e.currentTarget)), mode);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{title}</h2>
      {error && <p style={{ color: 'var(--red)', fontSize: 13, margin: 0 }}>{error}</p>}
      {mode === 'register' && (
        <>
          <input name="name" placeholder="Full name" required />
          <input name="title" placeholder="Role title (optional)" />
        </>
      )}
      <input name="email" type="email" placeholder="Email" defaultValue={defaults.email} required />
      <input name="password" type="password" placeholder="Password" defaultValue={defaults.password} minLength={8} required />
      <button className="btn-primary btn">{title}</button>
    </form>
  );
}

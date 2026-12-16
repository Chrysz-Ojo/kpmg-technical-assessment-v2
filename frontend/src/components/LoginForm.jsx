import React, { useState } from 'react';

export default function LoginForm({ onLogin, error, isLoading }) {
  const [email, setEmail] = useState('alice@kpmg-demo.com');
  const [password, setPassword] = useState('Password123!');

  function handleSubmit(e) {
    e.preventDefault();
    onLogin(email, password);
  }

  return (
    <form className="card login-form" onSubmit={handleSubmit}>
      <h2>Sign in</h2>
      <p className="hint">Seed accounts use the password <code>Password123!</code> (see README).</p>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error && <p className="error-text">{error}</p>}
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

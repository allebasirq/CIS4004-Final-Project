export function LoginForm({ email, password, error, onEmailChange, onPasswordChange, onSubmit, onSwitch}) {
  return (
    <main>
      <h1>Login</h1>

      <form onSubmit={onSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
        />

        <button type="submit">Log In</button>
      </form>

      {error && <p>{error}</p>}

      <button type="button" onClick={onSwitch}>
        Need an account? Register
      </button>
    </main>
  );
}
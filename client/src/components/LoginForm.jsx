export function LoginForm({ email, password, error, onEmailChange, onPasswordChange, onSubmit, onSwitch}) {

  let errorElement = null;
    
  // Assign corresponding error if it exists
  if(error) errorElement = <p className="error-message" role="alert"> {error} </p>

  return (
    <main className="firstPageForm">

      <p className="brand-name">PebblePlan</p>
      <p className="sub-text">Organize your tasks</p>

      <h1>Login</h1>

      <form onSubmit={onSubmit}>

        <label htmlFor="email">Email</label>

        <input
          type="email"
          id="email"
          name="email"
          placeholder="Email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          required
        />

        <label htmlFor="password">Password</label>

        <input
          type="password"
          id="password"
          name="password"
          placeholder="Password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          required
        />

        <button className="button button-primary" type="submit">Log In</button>
      </form>

      {errorElement}

      <button className="button button-secondary" type="button" onClick={onSwitch}>
        Need an account? Register
      </button>
    </main>
  );
}
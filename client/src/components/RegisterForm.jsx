export function RegisterForm({ firstName, lastName, email, password, error, onFirstNameChange, onLastNameChange, onEmailChange, onPasswordChange, onSubmit, onSwitch}) {
    return (

      <main>
        <h1>Register</h1>

        <form onSubmit={onSubmit}>

          <input
            type="text"
            placeholder="First Name"
            value={firstName}
            onChange={(event) => onFirstNameChange(event.target.value)}
          />

          <input
            type="text"
            placeholder="Last Name"
            value={lastName}
            onChange={(event) => onLastNameChange(event.target.value)}
          />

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

          <button type="submit">Register</button>

        </form>

        {error && <p>{error}</p>}

        <button type="button" onClick={onSwitch}>
          Already have an account? Log In
        </button>

      </main>

    );
}
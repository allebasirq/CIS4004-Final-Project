export function RegisterForm({ firstName, lastName, email, password, error, onFirstNameChange, onLastNameChange, onEmailChange, onPasswordChange, onSubmit, onSwitch}) {
    
    let errorElement = null;
    
    // Assign corresponding error if it exists
    if(error) errorElement = <p className="error-message" role="alert"> {error} </p>

    return (

      <main className="firstPageForm">
        <p className="brand-name">PebblePlan</p>
        <p className="sub-text">Organize your tasks</p>

        <h1>Register</h1>

        <form onSubmit={onSubmit}>

          <label htmlFor="firstName">First Name</label>

          <input
            type="text"
            id="firstName"
            name="firstName"
            placeholder="First Name"
            value={firstName}
            onChange={(event) => onFirstNameChange(event.target.value)}
            required
          />

          <label htmlFor="lastName">Last Name</label>

          <input
            type="text"
            id="lastName"
            name="lastName"
            placeholder="Last Name"
            value={lastName}
            onChange={(event) => onLastNameChange(event.target.value)}
            required
          />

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

          <button className="button button-primary" type="submit">Register</button>

        </form>

        {errorElement}

        <button className="button button-secondary" type="button" onClick={onSwitch}>
          Already have an account? Log In
        </button>

      </main>

    );
}
import { useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8000";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [categories, setCategories] = useState([]);

  const [user, setUser] = useState(null);

  const [error, setError] = useState("");
  const [authMode, setAuthMode] = useState("login");

  const ALLOWED_COLORS = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6", "#EC4899"];
  const COLOR_NAMES = ["Red", "Orange", "Green", "Blue", "Purple", "Pink"];
  
  const [categoryName, setCategoryName] = useState("");
  const [categoryColor, setCategoryColor] = useState(ALLOWED_COLORS[0]);

  async function doLogin(event) {

    // Don't refresh the page when user clicks "submit" the login button. Let React handle the changes
    event.preventDefault();
    setError("");

    try {

      // Send HTTP request to login endpoint
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      // Get the data in json format
      const data = await response.json();

      // If response flags a HTTP error, flag here and return
      if (!response.ok) {
        setError(data.error || "Failed to login");
        return;
      }

      const userId = data.userId;
      setUser(data);

      if (userId) {
        await fetchCategories(userId);
      } else {
        console.error("No user ID found in login response:", data);
      }

    } catch (err) {
      console.error("Login error:", err);
      setError("Could not reach login server");
    }
  }

  async function doRegistration(event) {

    event.preventDefault();
    setError("");

    try {

      // Send HTTP request to register endpoint
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({firstName, lastName, email, password})
      });

      let data = await response.json();

      if(!response.ok) {
        setError(data.error || "Registration error");
        return;
      }

      setUser(data);

    } catch(err) {
      console.log("Registration error:", err);
      setError("Could not reach registration server");
    }

  }

  async function fetchCategories(userId) {

    try {

      const query = new URLSearchParams({ userId });
      const response = await fetch(`${API_URL}/category?${query.toString()}`);

      const data = await response.json();

      if(!response.ok) {
        console.error("Failed to fetch categories", data.error);
        return;
      }

      setCategories(data);

    } catch(err) {
      console.log("Fetch category error", err);
    }

  }

  async function createCategory(event) {

    event.preventDefault();
    setError("");

    try {

      // Send HTTP request to category endpoint
      const response = await fetch(`${API_URL}/category`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.userId,
          name: categoryName,
          color: categoryColor
        }),
      });

      // Get the data in json format
      const data = await response.json();

      // If response flags a HTTP error, flag here and return
      if (!response.ok) {
        setError(data.error || "Failed to create category");
        return;
      }

      await fetchCategories(user?.userId);
      setCategoryName("");
      setCategoryColor(ALLOWED_COLORS[0]);

    } catch (err) {
      console.error("Category creation error:", err);
      setError("Could not create new category");
    }

  }

  // If we don't have an user, display the login page
  if (!user) {

    let errorElement = null;
    if (error !== "") {
      errorElement = <p>{error}</p>;
    }

    if(authMode === "login") {

      // Return can only return a single tag. Wrap everything inside <main> tag
      return (

        <main>
          <h1>Login</h1>
          
          <form onSubmit={doLogin}>

            {/* The value is the content inside the input box */}
            {/* Update the email value as the user inputs inside the input box (target is the <input> element itself) */}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button type="submit">Log In</button>

          </form>
          {errorElement}

          <button type="button" 
            onClick={() => {setAuthMode("register"); 
            setError("")}}
          >
            Need an account? Register
          </button>

        </main>
      );

    }

    return (

      <main>
        <h1>Register</h1>

        <form onSubmit={doRegistration}>

          <input
            type="text"
            placeholder="First Name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />

          <input
            type="text"
            placeholder="Last Name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button type="submit">Register</button>

        </form>
        {errorElement}

        <button type="button" 
          onClick={() => {
            setAuthMode("login"); 
            setError("")
          }}
        >
          Already have an account? Log In
        </button>

      </main>

    );
  
  }

  let errorElement = null;
  if (error !== "") {
    errorElement = <p>{error}</p>;
  }
  
  // If a user is logged in, display the user's name and give an option to log out
  return (
    <main>
      <h1>Hello, {user.firstName}</h1>

      <h2>Categories</h2>
      <ul>
        {categories.map((category) => (
          <li key={category._id}>{category.name}</li>
        ))}
      </ul>

      <h3>Create new category</h3>

      <form onSubmit={createCategory}>

        <input
          type="text"
          placeholder="Category Name"
          value={categoryName}
          onChange={(event) => setCategoryName(event.target.value)}
        />

        <select
          value={categoryColor}
          onChange={(event) => setCategoryColor(event.target.value)}
        >
          {ALLOWED_COLORS.map((color, index) => (
            <option key={color} value={color}>
              {COLOR_NAMES[index]}
            </option>
          ))}
        </select>

        <button type="submit">Create Category</button>

      </form>
      {errorElement}

      <button 
      onClick={ () => {
          setUser(null);
          setPassword("");
          setCategories([]);
          setEmail("");
      }}
      >
        Log out
      </button>

    </main>
  );
}

export default App;

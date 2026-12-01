import { useState } from "react";

import { 
  login as loginRequest, 
  register as registerRequest, 
  getCategories as getCategoriesRequest, 
  buildCategory as buildCategoryRequest,
  changeCategory as changeCategoryRequest,
  deleteCategory as deleteCategoryRequest,
  getTasks as getTasksRequest,
  createTask as createTaskRequest,
  updateTask as updateTaskRequest,
  deleteTask as deleteTaskRequest
} from "./services/api";

import "./App.css";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";
import { DashboardPage } from "./components/DashboardPage";

function App() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");

  const ALLOWED_COLORS = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6", "#EC4899"];
  const COLOR_NAMES = ["Red", "Orange", "Green", "Blue", "Purple", "Pink"];
  
  const [categoryName, setCategoryName] = useState("");
  const [categoryColor, setCategoryColor] = useState(ALLOWED_COLORS[0]);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskDate, setTaskDate] = useState("");
  const [taskCategoryId, setTaskCategoryId] = useState("");

  async function doLogin(event) {

    // Don't refresh the page when user clicks "submit" the login button. Let React handle the changes
    event.preventDefault();
    setError("");

    try {

      const data = await loginRequest(email, password);

      const userId = data.userId;
      setUser(data);

      if (userId) {
        await fetchCategories(userId);
        await fetchTasks(userId);
      } else {
        console.error("No user ID found in login response:", data);
      }

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message);
    }
  }

  async function doRegistration(event) {

    // Don't refresh the page when user clicks "submit" the register button. Let React handle the changes
    event.preventDefault();
    setError("");

    try {

      const data = await registerRequest(firstName, lastName, email, password);
      setUser(data);

      if(data.userId) {
        await fetchCategories(data.userId);
        await fetchTasks(data.userId);

        setFirstName("");
        setLastName("");
        setEmail("");
        setPassword("");
      }

    } catch(err) {
      console.error("Registration error:", err);
      setError(err.message);
    }

  }

  async function fetchCategories(userId) {

    try {

      const data = await getCategoriesRequest(userId);
      setCategories(data);
      setTaskCategoryId((currentCategoryId) => (
        data.some((category) => category._id === currentCategoryId)
          ? currentCategoryId
          : data[0]?._id || ""
      ));

    } catch(err) {
      console.error("Fetch category error:", err);
      setError(err.message);
    }

  }

  async function fetchTasks(userId) {
    try {
      const data = await getTasksRequest(userId);
      setTasks(data);
    } catch (err) {
      console.error("Fetch tasks error:", err);
      setError(err.message);
    }
  }

  function resetTaskForm() {
    setEditingTaskId(null);
    setTaskTitle("");
    setTaskDescription("");
    setTaskDate("");
    setTaskCategoryId(categories[0]?._id || "");
  }

  async function saveTask(event) {
    event.preventDefault();
    setError("");

    if (!user?.userId) {
      setError("You must be logged in to save a task");
      return;
    }

    if (!taskCategoryId) {
      setError("Create or select a category before saving a task");
      return;
    }

    try {
      if (editingTaskId) {
        await updateTaskRequest(editingTaskId, user.userId, {
          categoryId: taskCategoryId,
          title: taskTitle,
          description: taskDescription,
          date: taskDate,
        });
      } else {
        await createTaskRequest(
          user.userId,
          taskCategoryId,
          taskTitle,
          taskDescription,
          taskDate
        );
      }

      await fetchTasks(user.userId);
      resetTaskForm();
    } catch (err) {
      console.error("Task save error:", err);
      setError(err.message);
    }
  }

  async function removeTask(taskId) {
    if (!user?.userId) {
      setError("You must be logged in to delete a task");
      return;
    }

    try {
      await deleteTaskRequest(taskId, user.userId);
      await fetchTasks(user.userId);

      if (editingTaskId === taskId) {
        resetTaskForm();
      }
    } catch (err) {
      console.error("Task deletion error:", err);
      setError(err.message);
    }
  }

  async function toggleTaskCompletion(task) {
    if (!user?.userId) {
      setError("You must be logged in to update a task");
      return;
    }

    try {
      await updateTaskRequest(task._id, user.userId, {
        isFinished: !task.isFinished,

      });
      await fetchTasks(user.userId);
    } catch (err) {
      console.error("Task status update error:", err);
      setError(err.message);
    }
  }

  async function createCategory(event) {

    event.preventDefault();
    setError("");

    if (!user?.userId) {
      setError("You must be logged in");
      return;
    }

    try {

      const data = await buildCategoryRequest(user.userId, categoryName, categoryColor);

      await fetchCategories(data.userId);
      setCategoryName("");
      setCategoryColor(ALLOWED_COLORS[0]);

    } catch (err) {
      console.error("Category creation error:", err);
      setError(err.message);
    }

  }

  async function updateCategory(categoryId) {

    if(!user?.userId) {
      setError("You must be logged in to update a category");
      return;
    }

    try {

      await changeCategoryRequest(categoryId, user.userId, categoryName, categoryColor);
      await fetchCategories(user.userId);

      setEditingCategoryId(null);
      setCategoryName("");
      setCategoryColor(ALLOWED_COLORS[0]);

    } catch(err) {
      console.error("Category update error:", err);
      setError(err.message);
    }

  }

  async function saveCategory(event) {
    event.preventDefault();

    if (editingCategoryId) {
      await updateCategory(editingCategoryId);
    } else {
      await createCategory(event);
    }
  }

  async function removeCategory(categoryId) {

    if(!user?.userId) {
      setError("You must be logged in to delete a category");
      return;
    }


    try {

      await deleteCategoryRequest(categoryId, user.userId);
      await fetchCategories(user.userId);

    } catch(err) {
      console.error("Category deletion error:", err);
      setError(err.message);
    }

  }

  // If we don't have a user, either display the login or registration page
  if (!user) {

    if(authMode === "login") {

      return (
        <LoginForm
          email={email}
          password={password}
          error={error}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onSubmit={doLogin}
          onSwitch={() => {
            setAuthMode("register");
            setError("");
          }}
        />
      );

    }

    return (
      <RegisterForm
        firstName={firstName}
        lastName={lastName}
        email={email}
        password={password}
        error={error}
        onFirstNameChange={setFirstName}
        onLastNameChange={setLastName}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={doRegistration}
        onSwitch={() => {
          setAuthMode("login");
          setError("");
        }}
      />
    );
  
  }

  // If a user is logged in, display the user's name and give an option to log out
  return (
    <DashboardPage
      user={user}
      categories={categories}
      error={error}
      tasks={tasks}
      categoryName={categoryName}
      categoryColor={categoryColor}
      allowedColors={ALLOWED_COLORS}
      colorNames={COLOR_NAMES}
      onCategoryNameChange={setCategoryName}
      onCategoryColorChange={setCategoryColor}
      taskTitle={taskTitle}
      taskDescription={taskDescription}
      taskDate={taskDate}
      taskCategoryId={taskCategoryId}
      onTaskTitleChange={setTaskTitle}
      onTaskDescriptionChange={setTaskDescription}
      onTaskDateChange={setTaskDate}
      onTaskCategoryChange={setTaskCategoryId}
      onSaveTask={saveTask}
      onCancelTaskEdit={resetTaskForm}
      onEditTask={(task) => {
        setEditingTaskId(task._id);
        setTaskTitle(task.title);
        setTaskDescription(task.description || "");
        setTaskDate(new Date(task.date).toISOString().slice(0, 10));
        setTaskCategoryId(task.categoryId);
      }}
      onDeleteTask={removeTask}
      onToggleTask={toggleTaskCompletion}
      isEditingTask={Boolean(editingTaskId)}
      onDeleteCategory={removeCategory}
      onSubmit={saveCategory}
      isEditing={Boolean(editingCategoryId)}
      onLogout={() => {
        setUser(null);
        setError("");
        setPassword("");
        setCategories([]);
        setTasks([]);
        setEmail("");
        setCategoryName("");
        setCategoryColor(ALLOWED_COLORS[0]);
        setEditingCategoryId(null);
        resetTaskForm();
      }}
      onEditCategory={(category) => {
        setEditingCategoryId(category._id);
        setCategoryName(category.name);
        setCategoryColor(category.color);
      }}
    />
  );
}

export default App;

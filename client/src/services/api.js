const API_URL = "http://localhost:8000";

export async function login(email, password) {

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
        throw new Error(data.error || "Failed to login");
    }

    return data;
  
}

export async function register(firstName, lastName, email, password) {

    // Send HTTP request to register endpoint
    const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({firstName, lastName, email, password})
    });

    const data = await response.json();

    if(!response.ok) {
        throw new Error(data.error || "Registration error");
    }

    return data;

}

export async function getCategories(userId) {

    const query = new URLSearchParams({ userId });
    const response = await fetch(`${API_URL}/category?${query.toString()}`);

    const data = await response.json();

    if(!response.ok) {
        throw new Error(data.error || "Failed to fetch categories");
    }

    return data;
}

export async function buildCategory(userId, name, color) {

    // Send HTTP request to category endpoint
    const response = await fetch(`${API_URL}/category`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: userId,
            name: name,
            color: color
        }),
    });

    // Get the data in json format
    const data = await response.json();

    // If response flags a HTTP error, flag here and return
    if (!response.ok) {
        throw new Error(data.error || "Failed to create category");
    }

    return data;

}

export async function changeCategory(categoryId, userId, name, color) {

    // Send HTTP request to category endpoint
    const response = await fetch(`${API_URL}/category/${encodeURIComponent(categoryId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: userId,
            name: name,
            color: color
        })
    });

    const data = await response.json();

    // If response flags a HTTP error, flag here and return
    if (!response.ok) {
        throw new Error(data.error || "Failed to update category");
    }

    return data;

}

export async function deleteCategory(categoryId, userId) {

    // Send HTTP request to category endpoint
    const response = await fetch(`${API_URL}/category/${encodeURIComponent(categoryId)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: userId
        })
    });

    const data = await response.json();

    // If response flags a HTTP error, flag here and return
    if (!response.ok) {
        throw new Error(data.error || "Failed to delete category");
    }

    return data;

}

export async function getTasks(userId) {
    const query = new URLSearchParams({ userId });
    const response = await fetch(`${API_URL}/task?${query.toString()}`);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to fetch tasks");
    }

    return data;
}

export async function createTask(userId, categoryId, title, description, date) {
    const response = await fetch(`${API_URL}/task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, categoryId, title, description, date }),
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to create task");
    }

    return data;
}

export async function updateTask(taskId, userId, changes) {
    const response = await fetch(`${API_URL}/task/${encodeURIComponent(taskId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...changes }),
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to update task");
    }

    return data;
}

export async function deleteTask(taskId, userId) {
    const response = await fetch(`${API_URL}/task/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to delete task");
    }

    return data;
}
export function DashboardPage({
    user,
    categories,
    tasks,
    error,
    categoryName,
    categoryColor,
    allowedColors,
    colorNames,
    onCategoryNameChange,
    onCategoryColorChange,
    onDeleteCategory,
    onSubmit,
    isEditing,
    onLogout,
    onEditCategory,
    taskTitle,
    taskDescription,
    taskDate,
    taskCategoryId,
    onTaskTitleChange,
    onTaskDescriptionChange,
    onTaskDateChange,
    onTaskCategoryChange,
    onSaveTask,
    onCancelTaskEdit,
    onEditTask,
    onDeleteTask,
    onToggleTask,
    isEditingTask,
}) {
    return (
        <main>
            <h1>Hello, {user.firstName}</h1>

            <h2>Categories</h2>
            <ul>
                {categories.map((category) => (
                    <li key={category._id}>
                        {category.name}

                        <button
                            type="button"
                            onClick={() => onEditCategory(category)}
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={() => onDeleteCategory(category._id)}
                        >
                            Delete
                        </button>

                    </li>
                ))}
            </ul>

            <h3>Create new category</h3>

            <form onSubmit={onSubmit}>

                <input
                    type="text"
                    placeholder="Category Name"
                    value={categoryName}
                    onChange={(event) => onCategoryNameChange(event.target.value)}
                />

                <select
                value={categoryColor}
                onChange={(event) => onCategoryColorChange(event.target.value)}
                >
                {allowedColors.map((color, index) => (
                    <option key={color} value={color}>
                    {colorNames[index]}
                    </option>
                ))}
                </select>

                <button type="submit">
                    {isEditing ? "Save Changes" : "Create Category"}
                </button>

            </form>

            {error && <p>{error}</p>}

            <h2>Tasks</h2>
            {tasks.length === 0 ? ( <p>No tasks yet.</p> ) : (
                <ul>
                    {tasks.map((task) => {
                        const taskCategory = categories.find(
                            (category) => category._id === task.categoryId
                        );

                        return (
                            <li key={task._id}>
                                <strong>{task.title}</strong>
                                {task.description && <p>{task.description}</p>}
                                <p>
                                    Category: {taskCategory?.name || "Category unavailable"} |
                                    Due: {new Date(task.date).toLocaleDateString()} |
                                    {task.isFinished ? " Completed" : " Not completed"}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => onEditTask(task)}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onToggleTask(task)}
                                >
                                    {task.isFinished ? "Mark incomplete" : "Mark complete"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDeleteTask(task._id)}
                                >
                                    Delete
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}

            <h3>{isEditingTask ? "Edit task" : "Create task"}</h3>
            {categories.length === 0 && (
                <p>Create a category before adding tasks.</p>
            )}
            <form onSubmit={onSaveTask}>
                <input
                    type="text"
                    placeholder="Task title"
                    value={taskTitle}
                    onChange={(event) => onTaskTitleChange(event.target.value)}
                    required
                />
                <textarea
                    placeholder="Description (optional)"
                    value={taskDescription}
                    onChange={(event) => onTaskDescriptionChange(event.target.value)}
                />
                <input
                    type="date"
                    value={taskDate}
                    onChange={(event) => onTaskDateChange(event.target.value)}
                    required
                />
                <select
                    value={taskCategoryId}
                    onChange={(event) => onTaskCategoryChange(event.target.value)}
                    required
                    disabled={categories.length === 0}
                >
                    {categories.length === 0 ? (
                        <option value="">No categories available</option>
                    ) : (
                        categories.map((category) => (
                            <option key={category._id} value={category._id}>
                                {category.name}
                            </option>
                        ))
                    )}
                </select>
                <button type="submit" disabled={categories.length === 0}>
                    {isEditingTask ? "Save task" : "Create task"}
                </button>
                {isEditingTask && (
                    <button type="button" onClick={onCancelTaskEdit}>
                        Cancel
                    </button>
                )}
            </form>

            <button onClick={onLogout}>
                Log out
            </button>

        </main>
    );
}

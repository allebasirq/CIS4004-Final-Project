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

    let errorElement = null;
    
    // Assign corresponding error if it exists
    if(error) errorElement = <p className="error-message" role="alert"> {error} </p>

    return (

        <main className="dashboard">

            <header className="dashboard-header">

                <div>
                    <p className="brand-name">PebblePlan</p>
                    <h1>Hello, {user.firstName}</h1>
                    <p className="sub-text">Keep track of your plans</p>
                </div>

                <button className="button button-secondary" type="button" onClick={onLogout}>
                    Log out
                </button>

            </header>

            {errorElement}

            <div className="dashboard-grid">

                <section className="panel">

                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">Organize</p>
                            <h2>Categories</h2>
                        </div>
                    </div>

                    {/* If we don't have any categories, output message to user for better clarification */}
                    {categories.length === 0 && ( <p className="empty-state">Create a category to start organizing tasks.</p>)}

                    <ul className="category-list">

                        {categories.map((category) => (
                            <li className="category-row" key={category._id}>

                                <span className="category-name">
                                    <span
                                        className="category-dot"
                                        style={{ backgroundColor: category.color }}
                                    />
                                    {category.name}
                                </span>

                                <span className="button-group">

                                    <button
                                        className="button button-small button-secondary"
                                        type="button"
                                        onClick={() => onEditCategory(category)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="button button-small button-delete"
                                        type="button"
                                        onClick={() => onDeleteCategory(category._id)}
                                    >
                                        Delete
                                    </button>

                                </span>
                            </li>
                        ))}

                    </ul>

                     {/* Change button accordingly */}
                    <h3>{isEditing ? "Edit category" : "Create a category"}</h3>

                    <form className="category-form" onSubmit={onSubmit}>

                        <input
                            type="text"
                            placeholder="Category name"
                            value={categoryName}
                            onChange={(event) => onCategoryNameChange(event.target.value)}
                            required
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
                        
                        {/* Change the title of the button according to the current state */}
                        <button className="button button-primary" type="submit">
                            {isEditing ? "Save changes" : "Add category"}
                        </button>

                    </form>
                </section>

                <section className="panel">
                    
                    <div className="section-heading">

                        <div>
                            <p className="eyebrow">Your schedule</p>
                            <h2>Tasks</h2>
                        </div>
                        
                        {/* How many tasks we currently have */}
                        <span className="task-count">{tasks.length}</span>
                    </div>
                    
                    {tasks.length === 0 && ( <p className="empty-state">You currently have no tasks.</p>)}
                    
                    {/* Where each task will be */}
                    <ul className="task-list">

                        {tasks.map((task) => {
                            const taskCategory = categories.find(
                                (category) => category._id === task.categoryId
                            );

                            return (
                                <li
                
                                    className={`task-card${task.isFinished ? " task-card-completed" : ""}`}
                                    key={task._id}
                                >
                                    <div className="task-card-content">

                                        <strong>{task.title}</strong>

                                        {task.description && <p className="muted-text">{task.description}</p>}

                                        <p className="task-meta">
                                            <span className="category-label">{taskCategory?.name || "Category unavailable"}</span>
                                            <span>Due {new Date(task.date).toLocaleDateString()}</span>
                                            <span>{task.isFinished ? "Completed" : "In progress"}</span>
                                        </p>

                                    </div>

                                    <span className="button-group task-actions">

                                        <button
                                            className="button button-small button-secondary"
                                            type="button"
                                            onClick={() => onEditTask(task)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="button button-small button-secondary"
                                            type="button"
                                            onClick={() => onToggleTask(task)}
                                        >
                                            {task.isFinished ? "Reopen" : "Complete"}
                                        </button>

                                        <button
                                            className="button button-small button-delete"
                                            type="button"
                                            onClick={() => onDeleteTask(task._id)}
                                        >
                                            Delete
                                        </button>

                                    </span>
                                </li>
                            );
                        })}
                    </ul>

                    <h3>{isEditingTask ? "Edit task" : "Add a task"}</h3>

                    {categories.length === 0 && ( <p className="empty-state">Create a category before adding tasks.</p>)}

                    <form className="task-form" onSubmit={onSaveTask}>

                        <input
                            type="text"
                            placeholder="Task title"
                            value={taskTitle}
                            onChange={(event) => onTaskTitleChange(event.target.value)}
                            required
                        />

                        <input
                            type="date"
                            value={taskDate}
                            onChange={(event) => onTaskDateChange(event.target.value)}
                            required
                        />

                        <textarea
                            placeholder="Description (optional)"
                            value={taskDescription}
                            onChange={(event) => onTaskDescriptionChange(event.target.value)}
                        />

                        <select
                            value={taskCategoryId}
                            onChange={(event) => onTaskCategoryChange(event.target.value)}
                            required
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

                        <span className="button-group task-form__actions">

                            <button
                                className="button button-primary"
                                type="submit"
                            >
                                {isEditingTask ? "Save task" : "Add task"}
                            </button>

                            {isEditingTask && (
                                <button
                                    className="button button-secondary"
                                    type="button"
                                    onClick={onCancelTaskEdit}
                                >
                                    Cancel
                                </button>
                            )}
                            
                        </span>

                    </form>
                </section>
            </div>
        </main>
    );
}

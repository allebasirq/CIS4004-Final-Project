export function DashboardPage({ user, categories, error, categoryName, categoryColor, allowedColors, colorNames, onCategoryNameChange, onCategoryColorChange, onDeleteCategory, onSubmit, isEditing, onLogout, onEditCategory }) {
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

            <button onClick={onLogout}>
                Log out
            </button>

        </main>
    );
}

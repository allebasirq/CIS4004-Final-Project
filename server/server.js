const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
const { MongoClient, ObjectId } = require('mongodb');

const PORT = 8000;
const ALLOWED_COLORS = ["#EF4444", "#F59E0B", "#10B981", "#3B82F6", "#8B5CF6", "#EC4899"];
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;     // I looked it up this regex online

// *********************** //
// * START DB CONNECTION * //
// *********************** //

let db;

async function connectDB() {
    const uri = "mongodb://localhost:27017/";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        db = client.db("calendar_app");
        console.log("Connected to DB");     // DEBUG

        // *************************** //
        // * START SERVER CONNECTION * //
        // *************************** //

        // Make server attempt listen to port
        const server = app.listen(PORT);

        // If successful, output message to user
        server.on("listening", () => {
            console.log("Now listening to PORT " + PORT);   
        });

        // Otherwise, catch error, report it and exit if unable to start the server
        server.on("error", (err) => {
            console.error("Failed to start server: " + err.message);
            process.exit(1);
        });

    } catch (error) {
        console.log(error);

        // Exit if fails to connect to db
        process.exit(1);
    }

}

connectDB();

// ***************** //
// * START ROUTING * //
// ***************** //

app.post("/register", async (req, res) => {

    // First name, last name, email and password

    // If req body is either null, undefined, empty or an array, output error (400 bad request) and return
    if(!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        invalidField(res);
        return;
    }

    let firstName = req.body.firstName;
    let lastName = req.body.lastName;
    let email = req.body.email;
    let password = req.body.password;

    let valid = true;

    // If first name and last name are either not strings or empty, it is not a valid input
    if((typeof firstName !== "string" || firstName.trim() === "") || (typeof lastName !== "string" || lastName.trim() === "")) valid = false;

    // Clean first and last name
    if(typeof firstName === "string") firstName = firstName.trim();
    if(typeof lastName === "string") lastName = lastName.trim();

    // If email is a string, remove extra white space and lower the character case for consistency
    if(typeof email === "string") {

        email = email.trim();
        email = email.toLowerCase();

        if(email === "" || !emailRegex.test(email)) valid = false;
    
    // Otherwise, if it is not a string or it is just an empty string, it is not a valid input
    } else valid = false;

    if(typeof password !== "string" || password.trim() === "" || password.length < 8) valid = false;

    if(valid) {

        try {

            // Get collection
            let collection = db.collection("Users");

            // Check if email already exists in the collection
            let existingUser = await collection.findOne({email});

            // If email exists in the collection, output error and return
            if(existingUser) {
                res.status(409).json({ error: "Email already registered" });
                return;
            }
            
            // I decided to hash the password so I could practice :D
            const hashedPassword = await bcrypt.hash(password, 10);

            let result = await collection.insertOne(
                {   
                    firstName: firstName, 
                    lastName: lastName, 
                    email: email, 
                    password: hashedPassword
                });

            res.status(201).json(
                {
                    firstName: firstName,
                    lastName: lastName,
                    email: email
                }
            );

        } catch(error) {
            console.log("Failed to POST into users. Error: " + error);
            res.status(500).json({error: error.message});
        }


    } else invalidField(res);

});

app.post("/login", async (req, res) => {

    // If req body is either null, undefined, empty or an array, output error (400 bad request) and return
    if(!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        invalidField(res);
        return;
    }

    let email = req.body.email;
    let password = req.body.password;

    let valid = true;

    // If either the email or password are not strings or are empty, it is an invalid input
    if(typeof email !== "string" || email === "") valid = false;
    if(typeof password !== "string" || password.trim() === "") valid = false;

    // Clean email
    if(typeof email === "string") {
        email = email.trim();
        email = email.toLowerCase();

        if(email === "") valid = false;
    }

    if(valid) {

        try {

            // Get collection and try to get the user
            let collection = db.collection("Users");
            let findUser = await collection.findOne({email});

            // If user not found, return corresponding error
            if(!findUser) {
                res.status(401).json({error: "Invalid email or password"});
                return;
            }

            // Check if password is valid
            let validPassword = await bcrypt.compare(password, findUser.password);

            // If not valid, return corresponding error
            if(!validPassword) {
                res.status(401).json({error: "Invalid email or password"});
                return;
            }

            // 200 is the standard status for a successful login
            res.status(200).json({
                userId: findUser._id,
                firstName: findUser.firstName,
                lastName: findUser.lastName,
                email: findUser.email
            });

        } catch(error) {
            console.log("Failed to GET user. Error: " + error);
            res.status(500).json({error: error.message});
        }

    } else invalidField(res);


});

app.post("/task", async (req, res) => {

    // _id, userId, categoryId, title, description, date, isFinished, createdAt

    // If req body is either null, undefined, empty or an array, output error (400 bad request) and return
    if(!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        invalidField(res);
        return;
    }

    let userId = req.body.userId;
    let categoryId = req.body.categoryId;
    let title = req.body.title;
    let description = req.body.description;
    let date = req.body.date;
    const isFinished = false;

    if(typeof title !== "string" || title.trim() === "") {
        invalidField(res);
        return;
    }
    title = title.trim();

    if (description === undefined) {
        description = "";
    }

    if(typeof description !== "string") {
        invalidField(res);
        return;
    }
    description = description.trim();

    if(typeof date !== "string") {
        invalidField(res);
        return;
    }
    date = date.trim();

    if(date === "") {
        invalidField(res);
        return;
    }

    const parsedDate = new Date(date);

    // Check if the date is actually valid
    if (Number.isNaN(parsedDate.getTime())) {
        invalidField(res);
        return;
    }

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    if (typeof categoryId !== "string" || categoryId.trim() === "") {
        invalidField(res);
        return;
    }
    categoryId = categoryId.trim();

    if (!ObjectId.isValid(categoryId)) {
        invalidField(res);
        return;
    }

    try {

        let usersCollection = db.collection("Users");
        let categoryCollection = db.collection("Category");
        let taskCollection = db.collection("Task");

        const ownerId = new ObjectId(userId);
        const catId = new ObjectId(categoryId);

        const existingUser = await usersCollection.findOne({_id: ownerId});
        if (!existingUser) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        const existingCategory = await categoryCollection.findOne({_id: catId});
        if (!existingCategory) {
            res.status(404).json({ error: "Category not found" });
            return;
        }

        if (!existingCategory.userId || !existingCategory.userId.equals(ownerId)) {
            res.status(403).json({ error: "Not authorized to use this category" });
            return;
        }

        const createdAt = new Date();
        const result = await taskCollection.insertOne({
            userId: ownerId,
            categoryId: catId,
            title: title,
            description: description,
            date: parsedDate,
            isFinished: isFinished,
            createdAt: createdAt
        });

        res.status(201).json({
            id: result.insertedId,
            userId: ownerId,
            categoryId: catId,
            title: title,
            description: description,
            date: parsedDate,
            isFinished: isFinished,
            createdAt: createdAt
        });

    } catch(error) {
        console.log("Failed to POST into task. Error: " + error);
        res.status(500).json({error: error.message});
    }

});

app.put("/task/:id", async (req, res) => {

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        invalidField(res);
        return;
    }

    const rawTaskId = typeof req.params.id === "string" ? req.params.id.trim() : "";

    if (!ObjectId.isValid(rawTaskId)) {
        invalidField(res);
        return;
    }

    let userId = req.body.userId;
    let categoryId = req.body.categoryId;
    let title = req.body.title;
    let description = req.body.description;
    let date = req.body.date;
    let isFinished = req.body.isFinished;

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    if (title !== undefined) {
        if (typeof title !== "string" || title.trim() === "") {
            invalidField(res);
            return;
        }
        title = title.trim();
    }

    if (description !== undefined) {
        if (typeof description !== "string") {
            invalidField(res);
            return;
        }
        description = description.trim();
    }

    let parsedDate;
    if (date !== undefined) {
        if (typeof date !== "string") {
            invalidField(res);
            return;
        }
        date = date.trim();
        if (date === "") {
            invalidField(res);
            return;
        }
        parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) {
            invalidField(res);
            return;
        }
    }

    if (categoryId !== undefined) {
        if (typeof categoryId !== "string" || categoryId.trim() === "") {
            invalidField(res);
            return;
        }
        categoryId = categoryId.trim();

        if (!ObjectId.isValid(categoryId)) {
            invalidField(res);
            return;
        }
    }

    if (isFinished !== undefined && typeof isFinished !== "boolean") {
        invalidField(res);
        return;
    }

    try {
        const taskObjectId = new ObjectId(rawTaskId);
        const ownerId = new ObjectId(userId);

        const usersCollection = db.collection("Users");
        const categoryCollection = db.collection("Category");
        const taskCollection = db.collection("Task");

        const existingUser = await usersCollection.findOne({_id: ownerId});
        if (!existingUser) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        const existingTask = await taskCollection.findOne({_id: taskObjectId});
        if (!existingTask) {
            res.status(404).json({ error: "Task not found" });
            return;
        }

        if (!existingTask.userId || !existingTask.userId.equals(ownerId)) {
            res.status(403).json({ error: "Not authorized to update this task" });
            return;
        }

        let nextCategoryId = existingTask.categoryId;
        if (categoryId !== undefined) {
            const targetCatId = new ObjectId(categoryId);
            const existingCategory = await categoryCollection.findOne({_id: targetCatId});

            if (!existingCategory) {
                res.status(404).json({ error: "Category not found" });
                return;
            }

            if (!existingCategory.userId || !existingCategory.userId.equals(ownerId)) {
                res.status(403).json({ error: "Not authorized to use this category" });
                return;
            }
            nextCategoryId = targetCatId;
        }

        await taskCollection.updateOne(
            { _id: taskObjectId, userId: ownerId },
            { 
                $set: {
                    categoryId: nextCategoryId,
                    title: title !== undefined ? title : existingTask.title,
                    description: description !== undefined ? description : existingTask.description,
                    date: parsedDate !== undefined ? parsedDate : existingTask.date,
                    isFinished: isFinished !== undefined ? isFinished : existingTask.isFinished
                }
            }
        );

        const updatedTask = await taskCollection.findOne({_id: taskObjectId});
        res.status(200).json(updatedTask);

    } catch (error) {
        console.log("Failed to PUT /task/:id. Error: " + error);
        res.status(500).json({ error: error.message });
    }
});

app.delete("/task/:id", async (req, res) => {

    const rawTaskId = typeof req.params.id === "string" ? req.params.id.trim() : "";

    let userId = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body.userId : undefined;

    if (!ObjectId.isValid(rawTaskId)) {
        invalidField(res);
        return;
    }

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    try {
        const taskObjectId = new ObjectId(rawTaskId);
        const ownerId = new ObjectId(userId);

        const usersCollection = db.collection("Users");
        const taskCollection = db.collection("Task");

        const existingUser = await usersCollection.findOne({ _id: ownerId });
        if (!existingUser) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        const existingTask = await taskCollection.findOne({ _id: taskObjectId });
        if (!existingTask) {
            res.status(404).json({ error: "Task not found" });
            return;
        }

        if (!existingTask.userId || !existingTask.userId.equals(ownerId)) {
            res.status(403).json({ error: "Not authorized to delete this task" });
            return;
        }

        const result = await taskCollection.deleteOne({ _id: taskObjectId, userId: ownerId });
        if (result.deletedCount === 0) {
            res.status(404).json({ error: "Task not found" });
            return;
        }

        res.status(200).json({ deletedId: taskObjectId, userId: ownerId });
    } catch (error) {
        console.log("Failed to DELETE /task/:id. Error: " + error);
        res.status(500).json({ error: error.message });
    }
});

app.get("/task", async (req, res) => {

    // Get info from querystring
    let userId = req.query.userId;
    let categoryId = req.query.categoryId;
    let isFinished = req.query.isFinished;

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    let filterCategoryId;
    if (categoryId !== undefined) {
        if (typeof categoryId !== "string" || categoryId.trim() === "") {
            invalidField(res);
            return;
        }
        categoryId = categoryId.trim();
        if (!ObjectId.isValid(categoryId)) {
            invalidField(res);
            return;
        }
    }

    let filterFinished;
    if (isFinished !== undefined) {
        if (isFinished === "true") {
            filterFinished = true;
        } else if (isFinished === "false") {
            filterFinished = false;
        } else {
            invalidField(res);
            return;
        }
    }

    try {
        const ownerId = new ObjectId(userId);
        const usersCollection = db.collection("Users");
        const taskCollection = db.collection("Task");

        const existingUser = await usersCollection.findOne({_id: ownerId});
        if (!existingUser) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        const query = { userId: ownerId };
        if (categoryId !== undefined) {
            filterCategoryId = new ObjectId(categoryId);
            query.categoryId = filterCategoryId;
        }
        if (filterFinished !== undefined) {
            query.isFinished = filterFinished;
        }

        // An array of all tasks
        const tasks = await taskCollection.find(query).toArray();
        res.status(200).json(tasks);
    } catch (error) {
        console.log("Failed to GET /task. Error: " + error);
        res.status(500).json({ error: error.message });
    }

});

app.post("/category", async (req, res) => {

    // If req body is either null, undefined, empty or an array, output error (400 bad request) and return
    if(!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        invalidField(res);
        return;
    }

    let userId = req.body.userId;
    let name = req.body.name;
    let color = req.body.color;

    let valid = true;

    if(typeof name !== "string" || name.trim() === "") valid = false;                  // If name is not a string or is empty, it is not a valid input
    if(typeof userId !== "string" || userId.trim() === "") valid = false;              // If userId is not a string or is empty, it is not a valid input
    
    if(typeof color === "string") {                                                     // If color is a string, trim extra space and check if color is allowed
        color = color.trim();
        if(!ALLOWED_COLORS.includes(color)) valid = false;

    } else {
        valid = false;
    }

    // Clean userId and check if it is a valid Object Id to map correctly to Users
    if(typeof userId === "string") {
        userId = userId.trim();

        let validId = ObjectId.isValid(userId);

        if(!validId) {
            invalidField(res);
            return;
        }
    }

    // Clean name key
    if(typeof name === "string") {
        name = name.trim();
        name = name.toLowerCase();
        name = name.charAt(0).toUpperCase() + name.slice(1);
    }

    if(valid) {

        try {
            let collection = db.collection("Category");
            const ownerId = new ObjectId(userId);   // Create a new object Id

            let usersCollection = db.collection("Users");
            let validUser = await usersCollection.findOne({_id: ownerId});         // Check if we have a valid user

            if(!validUser) {
                res.status(404).json({error: "User not found"});
                return;
            }

            // Check if we have category duplicates
            let insertedCategory = await collection.findOne({userId: ownerId, name: name});

            if(insertedCategory) {
                res.status(409).json({error: "Category name exists"})
                return;
            }

            let result = await collection.insertOne({userId: ownerId, name: name, color: color});
            res.status(201).json({id: result.insertedId, userId: ownerId, name: name, color: color});

        } catch (error) {
            console.log("Failed to POST into category. Error: " + error);
            res.status(500).json({error: error.message});
        }
    }

    else invalidField(res);

});

app.put("/category/:id", async (req, res) => {

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        invalidField(res);
        return;
    }

    const rawCategoryId = typeof req.params.id === "string" ? req.params.id.trim() : "";
    let userId = req.body.userId;
    let name = req.body.name;
    let color = req.body.color;

    if (!ObjectId.isValid(rawCategoryId)) {
        invalidField(res);
        return;
    }

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    if (typeof name !== "string" || name.trim() === "") {
        invalidField(res);
        return;
    }
    name = name.trim().toLowerCase();
    name = name.charAt(0).toUpperCase() + name.slice(1);

    if (typeof color !== "string") {
        invalidField(res);
        return;
    }

    color = color.trim();
    if (!ALLOWED_COLORS.includes(color)) {
        invalidField(res);
        return;
    }

    try {
        const categoryId = new ObjectId(rawCategoryId);
        const ownerId = new ObjectId(userId);
        const usersCollection = db.collection("Users");
        const categoryCollection = db.collection("Category");

        // Check if user exists in the users collection
        const existingUser = await usersCollection.findOne({ _id: ownerId });
        if (!existingUser) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        // Check if category if exists in the category collection
        const existingCategory = await categoryCollection.findOne({ _id: categoryId });
        if (!existingCategory) {
            res.status(404).json({ error: "Category not found" });
            return;
        }

        // If the existing category user id is not equal to the owner id, we can't update the category
        if (!existingCategory.userId || !existingCategory.userId.equals(ownerId)) {
            res.status(403).json({ error: "Not authorized to update this category" });
            return;
        }

        // Check for duplicated but do not consider the current categoryId
        const duplicateCategory = await categoryCollection.findOne({
            userId: ownerId,
            name: name,
            _id: { $ne: categoryId }
        });

        if (duplicateCategory) {
            res.status(409).json({ error: "Category name exists" });
            return;
        }

        await categoryCollection.updateOne(
            { _id: categoryId, userId: ownerId },
            { $set: { name: name, color: color } }
        );

        res.status(200).json({
            id: categoryId,
            userId: ownerId,
            name: name,
            color: color
        });

    } catch (error) {
        console.log("Failed to PUT /category/:id. Error: " + error);
        res.status(500).json({ error: error.message });
    }

});

app.delete("/category/:id", async (req, res) => {

    const rawCategoryId = typeof req.params.id === "string" ? req.params.id.trim() : "";

    let userId = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body.userId : undefined;

    if (!ObjectId.isValid(rawCategoryId)) {
        invalidField(res);
        return;
    }

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    try {
        const categoryId = new ObjectId(rawCategoryId);
        const ownerId = new ObjectId(userId);

        const usersCollection = db.collection("Users");
        const categoryCollection = db.collection("Category");
        const taskCollection = db.collection("Task");

        // User not found in Users collection
        const existingUser = await usersCollection.findOne({ _id: ownerId });
        if (!existingUser) {
            res.status(404).json({error: "User not found"});
            return;
        }

        // Category not found in Category collection
        const existingCategory = await categoryCollection.findOne({ _id: categoryId });
        if (!existingCategory) {
            res.status(404).json({error: "Category not found"});
            return;
        }

        // Can't delete a category that doesn't belong to the specific user
        if (!existingCategory.userId || !existingCategory.userId.equals(ownerId)) {
            res.status(403).json({error: "Not authorized to delete this category" });
            return;
        }

        // Block deletion if any tasks still reference this category
        const linkedTaskCount = await taskCollection.countDocuments({categoryId: categoryId, userId: ownerId});

        // If we have categories linked, we can't delete it
        if (linkedTaskCount > 0) {
            res.status(409).json({error: "Cannot delete category while tasks are assigned to it"});
            return;
        }

        const result = await categoryCollection.deleteOne({ _id: categoryId, userId: ownerId });
        if (result.deletedCount === 0) {
            res.status(404).json({ error: "Category not found" });
            return;
        }

        res.status(200).json({ deletedId: categoryId, userId: ownerId });

    } catch (error) {
        console.log("Failed to DELETE /category/:id. Error: " + error);
        res.status(500).json({ error: error.message });
    }
});

app.get("/category", async (req, res) => {

    // Get userId from the querystring
    let userId = req.query.userId;

    console.log("GET /category req.query:", req.query);

    if (typeof userId !== "string" || userId.trim() === "") {
        invalidField(res);
        return;
    }
    userId = userId.trim();

    if (!ObjectId.isValid(userId)) {
        invalidField(res);
        return;
    }

    try {
        const ownerId = new ObjectId(userId);
        const usersCollection = db.collection("Users");
        const categoryCollection = db.collection("Category");

        const existingUser = await usersCollection.findOne({_id: ownerId});
        if (!existingUser) {
            res.status(404).json({ error: "User not found" });
            return;
        }

        const categories = await categoryCollection.find({userId: ownerId}).toArray();
        res.status(200).json(categories);

    } catch (error) {

        console.log("Failed to GET /category. Error: " + error);
        res.status(500).json({ error: error.message });
    }
});

function invalidField(res) {
    res.status(400).json({error: "Invalid request fields"});
}

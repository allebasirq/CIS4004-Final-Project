CIS4004 Final Project

Requirements
- Node.js and npm
- MongoDB server

Start MongoDB first
MongoDB must be running on localhost port 27017 before starting the API server.

macOS Apple Silicon:
Run this from the directory containing the mongodb-macos-aarch64--9.0.8 folder:
mkdir -p ./data
./mongodb-macos-aarch64--9.0.8/bin/mongod --dbpath ./data
Keep this terminal open while using the application. The ./data path is relative
to the current directory.

Windows:
Install MongoDB Community Server and start the MongoDB service from the Windows
Services application. If running MongoDB manually instead, create a data folder
(for example, C:\data\db) and run the installed mongod.exe with that folder as
the dbpath. The executable location depends on the MongoDB version installed.
Keep MongoDB running on localhost port 27017.

Start the web server
Open a second terminal in the project directory and run:
cd server
npm install
npm start
The API server listens on port 8000. Start it after MongoDB is running.

Start the React application
Open a third terminal in the project directory and run:
cd client
npm install
npm run dev
Open the URL printed by Vite, normally http://localhost:5173.

MongoDB
The database is named calendar_app. The application uses these collections:
Users
Category
Task
MongoDB creates the collections when the application first saves records.

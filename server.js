// const express = require("express");
// const app = express();
// const path = require("path");
// const MongoClient = require("mongodb").MongoClient;

// const PORT = 5050;
// app.use(express.urlencoded({ extended: true }));
// app.use(express.static(path.join(__dirname, "public")));

// const MONGO_URL = "mongodb://localhost:27017/";
// const client = new MongoClient(MONGO_URL);

// //GET all users
// app.get("/getUsers", async (req, res) => {
//     await client.connect(MONGO_URL);
//     console.log('Connected successfully to server');

//     const db = client.db("docker_learning");
//     const data = await db.collection('users').find({}).toArray();
    
//     client.close();
//     res.send(data);
// });

// //POST new user
// app.post("/addUser", async (req, res) => {
//     const userObj = req.body;
//     console.log(req.body);
//     await client.connect(MONGO_URL);
//     console.log('Connected successfully to server');

//     const db = client.db("docker_learning");
//     const data = await db.collection('users').insertOne(userObj);
//     console.log(data);
//     console.log("data inserted in DB");
//     client.close();
// });


// app.listen(PORT, () => {
//     console.log(`server running on port ${PORT}`);
// });




const express = require("express");
const app = express();
const path = require("path");
const { MongoClient } = require("mongodb");

const PORT_CANDIDATES = [process.env.PORT, 5050].filter(Boolean);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Connection
const MONGO_URL =
  "mongodb://admin:admin123@localhost:27017/?authSource=admin";

const client = new MongoClient(MONGO_URL);

let db;

let server;

async function startServer() {
    for (const port of PORT_CANDIDATES) {
        try {
            await new Promise((resolve, reject) => {
                server = app.listen(port, resolve);
                server.once("error", reject);
            });

            console.log(`Server running on http://localhost:${port}`);
            return;
        } catch (err) {
            if (err.code !== "EADDRINUSE") {
                throw err;
            }

            console.warn(`Port ${port} is already in use, trying another port...`);
        }
    }

    throw new Error("No available ports found to start the server.");
}

// Connect to MongoDB once when the server starts
async function connectDB() {
    try {
        await client.connect();
        console.log("✅ Connected to MongoDB");

        db = client.db("docker_learning");

        await startServer();
    } catch (err) {
        console.error("❌ Startup Error:", err);
        process.exitCode = 1;
    }
}

connectDB();

// Serve Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Get all users
app.get("/getUsers", async (req, res) => {
    try {
        const users = await db.collection("users").find({}).toArray();
        res.json(users);
    } catch (err) {
        console.log(err);
        res.status(500).send("Error fetching users");
    }
});

// Add User
app.post("/addUser", async (req, res) => {
    try {
        const userObj = req.body;

        const result = await db.collection("users").insertOne(userObj);

        console.log("Inserted:", result.insertedId);

        res.send(`
            <h2>User Added Successfully!</h2>
            <a href="/">Go Back</a>
        `);

    } catch (err) {
        console.log(err);
        res.status(500).send("Error inserting user");
    }
});
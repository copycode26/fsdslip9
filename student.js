const express = require("express");
const mongoose = require("mongoose");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/student_db")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Schema
const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String,
    marks: Number,
    department: String
});

const Student = mongoose.model("Student", studentSchema);

// ================= HOME PAGE =================
app.get("/", async (req, res) => {
    const students = await Student.find();

    let list = students.map(s => `
        <div style="border:1px solid black; padding:10px; margin:10px;">
            <b>${s.name}</b><br>
            Age: ${s.age}<br>
            Course: ${s.course}<br>
            Marks: ${s.marks}<br>
            Dept: ${s.department}<br>

            <!-- Update -->
            <form action="/update/${s._id}" method="POST">
                <input name="name" value="${s.name}" required>
                <input name="age" type="number" value="${s.age}" required>
                <input name="course" value="${s.course}">
                <input name="marks" type="number" value="${s.marks}">
                <input name="department" value="${s.department}">
                <button>Update</button>
            </form>

            <!-- Delete -->
            <form action="/delete/${s._id}" method="POST">
                <button>Delete</button>
            </form>
        </div>
    `).join("");

    res.send(`
        <h2>Student Management System</h2>

        <!-- ADD -->
        <h3>Add Student</h3>
        <form action="/add" method="POST">
            Name: <input name="name" required><br>
            Age: <input name="age" type="number" required><br>
            Course: <input name="course"><br>
            Marks: <input name="marks" type="number"><br>
            Department: <input name="department"><br>
            <button>Add</button>
        </form>

        <!-- SEARCH -->
        <h3>Search by Name</h3>
        <form action="/search" method="GET">
            Name: <input name="name">
            <button>Search</button>
        </form>

        <!-- FILTER -->
        <h3>Filter by Marks > </h3>
        <form action="/filterMarks" method="GET">
            Marks: <input name="marks" type="number">
            <button>Filter</button>
        </form>

        <h3>Filter by Course</h3>
        <form action="/filterCourse" method="GET">
            Course: <input name="course">
            <button>Filter</button>
        </form>

        <h3>All Students</h3>
        ${list}
    `);
});


// ================= CREATE =================
app.post("/add", async (req, res) => {
    await Student.create({
        ...req.body,
        age: Number(req.body.age),
        marks: Number(req.body.marks)
    });
    res.redirect("/");
});


// ================= UPDATE =================
app.post("/update/:id", async (req, res) => {
    await Student.findByIdAndUpdate(req.params.id, {
        ...req.body,
        age: Number(req.body.age),
        marks: Number(req.body.marks)
    });
    res.redirect("/");
});


// ================= DELETE =================
app.post("/delete/:id", async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect("/");
});


// ================= SEARCH =================
app.get("/search", async (req, res) => {
    const students = await Student.find({
        name: { $regex: req.query.name, $options: "i" }
    });

    res.send(`<h3>Search Result</h3>${JSON.stringify(students)}<br><a href="/">Back</a>`);
});


// ================= FILTER =================
app.get("/filterMarks", async (req, res) => {
    const students = await Student.find({
        marks: { $gt: Number(req.query.marks) }
    });
    console.log(students)
    res.send(`<h3>Filter Result</h3>${JSON.stringify(students)}<br><a href="/">Back</a>`);
});

app.get("/filterCourse", async (req, res) => {
    const students = await Student.find({
        course: req.query.course
    });

    res.send(`<h3>Filter Result</h3>${JSON.stringify(students)}<br><a href="/">Back</a>`);
});


// ================= SERVER =================
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
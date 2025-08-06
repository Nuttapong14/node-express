const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();
const { Pool } = require("pg");

const app = express();
app.use(cors());

app.use(bodyParser.json());

// PostgreSQL connection configuration
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const port = 3000;

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to PostgreSQL database:", err.stack);
  } else {
    console.log("Successfully connected to PostgreSQL database");
    release();
  }
});

// GET /users - Get all users from database
app.get("/users", async (req, res) => {
  try {
    console.log("[DB Action] GET /users - Fetching all users from database");
    const query = "SELECT id, firstname, lastname, age, gender, interest, description, firstname || ' ' || lastname AS fullname FROM tutorials ORDER BY id";
    console.log("[DB Query]", query);
    
    const result = await pool.query(query);
    
    console.log(`[DB Result] Successfully fetched ${result.rows.length} users`);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// POST /users - Create new user in database
app.post("/users", async (req, res) => {
  const { firstname, lastname, age, gender, interest, description } = req.body;

  // Input validation
  if (!firstname || !lastname || !age || !gender) {
    return res.status(400).json({
      message:
        "Missing required fields: firstname, lastname, age, and gender are required",
    });
  }

  if (
    typeof firstname !== "string" ||
    typeof lastname !== "string" ||
    typeof gender !== "string"
  ) {
    return res.status(400).json({
      message: "firstname, lastname, and gender must be strings",
    });
  }

  // Validate optional string fields
  if (interest && typeof interest !== "string") {
    return res.status(400).json({
      message: "interest must be a string",
    });
  }

  if (description && typeof description !== "string") {
    return res.status(400).json({
      message: "description must be a string",
    });
  }

  if (typeof age !== "number" || age <= 0) {
    return res.status(400).json({
      message: "age must be a positive number",
    });
  }

  // Validate gender values
  const validGenders = ["male", "female", "other", "prefer_not_to_say"];
  if (!validGenders.includes(gender.toLowerCase())) {
    return res.status(400).json({
      message: "gender must be one of: male, female, other, prefer_not_to_say",
    });
  }

  try {
    console.log("[DB Action] POST /users - Creating new user in database");
    const query = "INSERT INTO tutorials (firstname, lastname, age, gender, interest, description) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *";
    const params = [
      firstname.trim(),
      lastname.trim(),
      age,
      gender.toLowerCase(),
      interest ? interest.trim() : null,
      description ? description.trim() : null,
    ];
    console.log("[DB Query]", query);
    console.log("[DB Params]", params);
    
    const result = await pool.query(query, params);
    
    const newUser = result.rows[0];
    console.log(`[DB Result] Successfully created user with ID: ${newUser.id}`);

    // Server ตอบกลับมาว่าเพิ่มแล้วเรียบร้อย
    res.status(201).json({
      message: "User created successfully",
      user: newUser,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// PUT /users/:id - Update user in database
app.put("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { firstname, lastname, age, gender, interest, description } = req.body;

  // Input validation (similar to POST)
  if (gender && typeof gender === "string") {
    const validGenders = ["male", "female", "other", "prefer_not_to_say"];
    if (!validGenders.includes(gender.toLowerCase())) {
      return res.status(400).json({
        message: "gender must be one of: male, female, other, prefer_not_to_say",
      });
    }
  }

  if (age && (typeof age !== "number" || age <= 0)) {
    return res.status(400).json({
      message: "age must be a positive number",
    });
  }

  // Validate optional string fields
  if (interest && typeof interest !== "string") {
    return res.status(400).json({
      message: "interest must be a string",
    });
  }

  if (description && typeof description !== "string") {
    return res.status(400).json({
      message: "description must be a string",
    });
  }

  try {
    // Build the update query dynamically based on provided fields
    const updates = [];
    const values = [];
    let query = "UPDATE tutorials SET ";

    if (firstname && typeof firstname === "string") {
      updates.push(`firstname = $${values.length + 1}`);
      values.push(firstname.trim());
    }
    if (lastname && typeof lastname === "string") {
      updates.push(`lastname = $${values.length + 1}`);
      values.push(lastname.trim());
    }
    if (age) {
      updates.push(`age = $${values.length + 1}`);
      values.push(age);
    }
    if (gender) {
      updates.push(`gender = $${values.length + 1}`);
      values.push(gender.toLowerCase());
    }
    if (interest !== undefined) {
      updates.push(`interest = $${values.length + 1}`);
      values.push(interest ? interest.trim() : null);
    }
    if (description !== undefined) {
      updates.push(`description = $${values.length + 1}`);
      values.push(description ? description.trim() : null);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    query +=
      updates.join(", ") + ` WHERE id = $${values.length + 1} RETURNING *`;
    values.push(id);

    console.log(`[DB Action] PUT /users/${id} - Updating user in database`);
    console.log("[DB Query]", query);
    console.log("[DB Params]", values);
    
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      console.log(`[DB Result] User with ID ${id} not found for update`);
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`[DB Result] Successfully updated user with ID: ${id}`);
    res.json({
      message: "User updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /users/:id - Get a single user from database
app.get("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    console.log(`[DB Action] GET /users/${id} - Fetching single user from database`);
    const query = "SELECT id, firstname, lastname, age, gender, interest, description, firstname || ' ' || lastname AS fullname FROM tutorials WHERE id = $1";
    console.log("[DB Query]", query);
    console.log("[DB Params]", [id]);
    
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      console.log(`[DB Result] User with ID ${id} not found`);
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`[DB Result] Successfully fetched user with ID: ${id}`);
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE /users/:id - Delete user from database
app.delete("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    console.log(`[DB Action] DELETE /users/${id} - Deleting user from database`);
    const query = "DELETE FROM tutorials WHERE id = $1 RETURNING *";
    console.log("[DB Query]", query);
    console.log("[DB Params]", [id]);
    
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      console.log(`[DB Result] User with ID ${id} not found for deletion`);
      return res.status(404).json({ message: "User not found" });
    }

    console.log(`[DB Result] Successfully deleted user with ID: ${id}`);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(port, (req, res) => {
  console.log(`Server is running on port ${port}`);
});

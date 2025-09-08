// authController.js
import { getDB } from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const signup = async (req, res) => {
  const db = getDB();
  const { name, email, password } = req.body;

  const userExists = await db.collection("users").findOne({ email });
  if (userExists) return res.status(400).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await db.collection("users").insertOne({ name, email, password: hashedPassword });

  const user = { _id: result.insertedId, name, email };
  res.status(201).json({ token: generateToken(user._id), user: { id: user._id, name, email } });
};

export const login = async (req, res) => {
  const db = getDB();
  const { email, password } = req.body;

  const user = await db.collection("users").findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

  res.json({ token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email } });
};

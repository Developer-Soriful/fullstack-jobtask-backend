import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

// GET all items with optional filters
export const getItems = async (req, res) => {
  try {
    const db = getDB();
    const query = {};

    if (req.query.category) query.category = req.query.category;
    if (req.query.minPrice) query.price = { $gte: Number(req.query.minPrice) };
    if (req.query.maxPrice)
      query.price = query.price
        ? { ...query.price, $lte: Number(req.query.maxPrice) }
        : { $lte: Number(req.query.maxPrice) };

    const items = await db.collection("items").find(query).toArray();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Error fetching items", error: err.message });
  }
};

// GET single item by ID
export const getItem = async (req, res) => {
  try {
    const db = getDB();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid item ID" });

    const item = await db.collection("items").findOne({ _id: new ObjectId(id) });
    if (!item) return res.status(404).json({ message: "Item not found" });

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: "Error fetching item", error: err.message });
  }
};

// CREATE new item
export const createItem = async (req, res) => {
  try {
    const db = getDB();
    const { name, category, price, image, description } = req.body;

    if (!name || !category || !price) return res.status(400).json({ message: "Name, category, and price are required" });

    const result = await db.collection("items").insertOne({ name, category, price, image, description });
    const insertedItem = await db.collection("items").findOne({ _id: result.insertedId });

    res.status(201).json(insertedItem);
  } catch (err) {
    res.status(500).json({ message: "Error creating item", error: err.message });
  }
};

// UPDATE item by ID
export const updateItem = async (req, res) => {
  try {
    const db = getDB();
    const id = req.params.id;
    const { name, category, price, image, description } = req.body;

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid item ID" });

    const result = await db.collection("items").findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { name, category, price, image, description } },
      { returnDocument: "after" }
    );

    if (!result.value) return res.status(404).json({ message: "Item not found" });
    res.json(result.value);
  } catch (err) {
    res.status(500).json({ message: "Error updating item", error: err.message });
  }
};

// DELETE item by ID
export const deleteItem = async (req, res) => {
  try {
    const db = getDB();
    const id = req.params.id;

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid item ID" });

    const result = await db.collection("items").deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return res.status(404).json({ message: "Item not found" });

    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting item", error: err.message });
  }
};

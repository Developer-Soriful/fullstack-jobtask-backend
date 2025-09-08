import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

// Get user's cart
export const getCart = async (req, res) => {
  try {
    const db = getDB();
    let cart = await db.collection("carts").findOne({ user: new ObjectId(req.user._id) });
    if (!cart) {
      cart = { user: req.user._id, items: [] };
      await db.collection("carts").insertOne(cart);
    }
    res.json(cart.items);
  } catch (err) {
    res.status(500).json({ message: "Error fetching cart", error: err.message });
  }
};

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const db = getDB();
    const { itemId, quantity = 1 } = req.body;

    let cart = await db.collection("carts").findOne({ user: new ObjectId(req.user._id) });
    if (!cart) {
      cart = { user: req.user._id, items: [] };
      await db.collection("carts").insertOne(cart);
    }

    const existingItem = cart.items.find(i => i.item.toString() === itemId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ item: new ObjectId(itemId), quantity });
    }

    await db.collection("carts").updateOne({ user: new ObjectId(req.user._id) }, { $set: { items: cart.items } });
    res.json(cart.items);
  } catch (err) {
    res.status(500).json({ message: "Error adding to cart", error: err.message });
  }
};

// Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const db = getDB();
    const itemId = req.params.itemId;

    let cart = await db.collection("carts").findOne({ user: new ObjectId(req.user._id) });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter(i => i.item.toString() !== itemId);
    await db.collection("carts").updateOne({ user: new ObjectId(req.user._id) }, { $set: { items: cart.items } });

    res.json(cart.items);
  } catch (err) {
    res.status(500).json({ message: "Error removing from cart", error: err.message });
  }
};

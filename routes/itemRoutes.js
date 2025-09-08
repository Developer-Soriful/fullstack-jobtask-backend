import express from "express";
import { getItems, getItem, createItem, updateItem, deleteItem } from "../controllers/itemController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", getItems);
router.get("/:id", getItem);
router.post("/", protect, createItem);
router.put("/:id", protect, updateItem);
router.delete("/:id", protect, deleteItem);

export default router;

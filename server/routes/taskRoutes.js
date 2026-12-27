import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import auth from "../middleware/auth.js";

const router = Router();
const allowed = ["do-first", "schedule", "delegate", "drop"];
router.use(auth);

router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch { res.status(500).json({ message: "Could not load tasks" }); }
});

router.post("/", async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const quadrant = req.body.quadrant;
    if (!title || title.length > 180 || !allowed.includes(quadrant)) return res.status(400).json({ message: "Enter a task title and choose a valid quadrant" });
    const task = await Task.create({ userId: req.userId, title, quadrant });
    res.status(201).json({ task });
  } catch { res.status(500).json({ message: "Could not create task" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid task ID" });
    const updates = {};
    if (typeof req.body.title === "string") {
      const title = req.body.title.trim();
      if (!title || title.length > 180) return res.status(400).json({ message: "Task title must be 1–180 characters" });
      updates.title = title;
    }
    if (req.body.quadrant !== undefined) {
      if (!allowed.includes(req.body.quadrant)) return res.status(400).json({ message: "Invalid quadrant" });
      updates.quadrant = req.body.quadrant;
    }
    if (typeof req.body.completed === "boolean") {
      updates.completed = req.body.completed;
      updates.completedAt = req.body.completed ? new Date() : null;
    }
    const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch { res.status(500).json({ message: "Could not update task" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch { res.status(500).json({ message: "Could not delete task" }); }
});

router.delete("/", async (req, res) => {
  try {
    const result = await Task.deleteMany({ userId: req.userId, completed: true });
    res.json({ deletedCount: result.deletedCount });
  } catch { res.status(500).json({ message: "Could not clear completed tasks" }); }
});
export default router;

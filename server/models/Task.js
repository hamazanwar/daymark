import mongoose from "mongoose";
const taskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  quadrant: { type: String, enum: ["do-first", "schedule", "delegate", "drop"], required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, { timestamps: true });
taskSchema.index({ userId: 1, createdAt: -1 });
export default mongoose.model("Task", taskSchema);

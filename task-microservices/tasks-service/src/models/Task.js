const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'in_progress', 'done'],
      message: 'Status must be pending, in_progress, or done'
    },
    default: 'pending'
  },
  userId: {
    type: String,
    required: [true, 'User ID is required']
  },
  projectId: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
taskSchema.index({ userId: 1 });
taskSchema.index({ projectId: 1 });
taskSchema.index({ status: 1 });

module.exports = mongoose.model('Task', taskSchema);


const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    minlength: [3, 'Project name must be at least 3 characters'],
    maxlength: [100, 'Project name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  ownerId: {
    type: String,
    required: [true, 'Owner ID is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
projectSchema.index({ ownerId: 1 });

module.exports = mongoose.model('Project', projectSchema);


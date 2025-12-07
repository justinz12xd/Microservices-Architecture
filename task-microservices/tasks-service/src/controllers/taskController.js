const Task = require('../models/Task');
const { validateUser, validateOwnership } = require('../utils/validateUser');

// @desc    Get all tasks for user
// @route   GET /
const getAllTasks = async (req, res) => {
  try {
    const { isValid, userId, error } = validateUser(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const { status, projectId } = req.query;
    
    const filter = { userId };
    if (status) filter.status = status;
    if (projectId) filter.projectId = projectId;

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single task
// @route   GET /:id
const getTask = async (req, res) => {
  try {
    const { isValid, userId, error } = validateUser(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const ownership = validateOwnership(task, userId);
    if (!ownership.isOwner) {
      return res.status(403).json({
        success: false,
        message: ownership.error
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create task
// @route   POST /
const createTask = async (req, res) => {
  try {
    const { isValid, userId, error } = validateUser(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const { title, description, status, projectId } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      userId,
      projectId
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update task
// @route   PUT /:id
const updateTask = async (req, res) => {
  try {
    const { isValid, userId, error } = validateUser(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    let task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const ownership = validateOwnership(task, userId);
    if (!ownership.isOwner) {
      return res.status(403).json({
        success: false,
        message: ownership.error
      });
    }

    const { title, description, status, projectId } = req.body;

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, projectId },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete task
// @route   DELETE /:id
const deleteTask = async (req, res) => {
  try {
    const { isValid, userId, error } = validateUser(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const ownership = validateOwnership(task, userId);
    if (!ownership.isOwner) {
      return res.status(403).json({
        success: false,
        message: ownership.error
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get tasks by project
// @route   GET /project/:projectId
const getTasksByProject = async (req, res) => {
  try {
    const { isValid, userId, error } = validateUser(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const tasks = await Task.find({ 
      projectId: req.params.projectId,
      userId 
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTasksByProject
};


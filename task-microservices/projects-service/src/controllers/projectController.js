const Project = require('../models/Project');
const { validateOwner, validateOwnership } = require('../utils/validateOwner');

// @desc    Get all projects for user
// @route   GET /
const getAllProjects = async (req, res) => {
  try {
    const { isValid, ownerId, error } = validateOwner(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const projects = await Project.find({ ownerId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single project
// @route   GET /:id
const getProject = async (req, res) => {
  try {
    const { isValid, ownerId, error } = validateOwner(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const ownership = validateOwnership(project, ownerId);
    if (!ownership.isOwner) {
      return res.status(403).json({
        success: false,
        message: ownership.error
      });
    }

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create project
// @route   POST /
const createProject = async (req, res) => {
  try {
    const { isValid, ownerId, error } = validateOwner(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      ownerId
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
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

// @desc    Update project
// @route   PUT /:id
const updateProject = async (req, res) => {
  try {
    const { isValid, ownerId, error } = validateOwner(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    let project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const ownership = validateOwnership(project, ownerId);
    if (!ownership.isOwner) {
      return res.status(403).json({
        success: false,
        message: ownership.error
      });
    }

    const { name, description } = req.body;

    project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project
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

// @desc    Delete project
// @route   DELETE /:id
const deleteProject = async (req, res) => {
  try {
    const { isValid, ownerId, error } = validateOwner(req);
    if (!isValid) {
      return res.status(401).json({ success: false, message: error });
    }

    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const ownership = validateOwnership(project, ownerId);
    if (!ownership.isOwner) {
      return res.status(403).json({
        success: false,
        message: ownership.error
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject
};


const validateOwner = (req) => {
  const ownerId = req.headers['x-user-id'];
  
  if (!ownerId) {
    return {
      isValid: false,
      error: 'Owner ID not provided'
    };
  }

  return {
    isValid: true,
    ownerId
  };
};

const validateOwnership = (project, ownerId) => {
  if (project.ownerId !== ownerId) {
    return {
      isOwner: false,
      error: 'You are not authorized to access this project'
    };
  }

  return {
    isOwner: true
  };
};

module.exports = { validateOwner, validateOwnership };


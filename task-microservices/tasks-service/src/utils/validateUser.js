const validateUser = (req) => {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return {
      isValid: false,
      error: 'User ID not provided'
    };
  }

  return {
    isValid: true,
    userId
  };
};

const validateOwnership = (task, userId) => {
  if (task.userId !== userId) {
    return {
      isOwner: false,
      error: 'You are not authorized to access this task'
    };
  }

  return {
    isOwner: true
  };
};

module.exports = { validateUser, validateOwnership };


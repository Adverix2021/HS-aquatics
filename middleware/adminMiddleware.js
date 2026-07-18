import asyncHandler from 'express-async-handler';

/**
 * Middleware to restrict access only to users with the 'admin' role.
 * Must run after protectRoute.
 */
export const adminOnly = asyncHandler(async (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  } else {
    res.status(403);
    throw new Error('Access forbidden: Admins only');
  }
});

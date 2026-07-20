import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from 'express-async-handler';

/**
 * Generates a JSON Web Token for the user.
 * @param {string} id - The user ID
 * @returns {string} Signed JWT token
 */
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'supersecretjwtkeyforhsaquaticsproductiongrade';
  return jwt.sign({ id }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, addresses } = req.body;

  // Simple manual validations
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please include name, email, and password');
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters long');
  }

  // Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email address');
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'customer',
    addresses: addresses || []
  });

  if (user) {
    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        addresses: user.addresses
      }
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data provided');
  }
});

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please include email and password');
  }

  // Find user and explicitly select password since it has select: false
  const user = await User.findOne({ email }).select('+password');

  console.log('Login attempt for email:', email);
  if (user) {
    const isMatch = await user.matchPassword(password);
    console.log('User found. Password match:', isMatch);
    if (isMatch) {
      res.json({
        success: true,
        token: generateToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          addresses: user.addresses
        }
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } else {
    console.log('User not found');
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

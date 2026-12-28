import {
  startGoogleAuth,
  handleGoogleCallback,
} from '../controllers/googleAuthController.js'
import express from 'express'
import { uploadProfilePhoto } from '../middleware/profilePhotoMiddleware.js'
import {
  registerUser,
  loginUser,
  getCurrentUser,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  updateCurrentUser,
   uploadCurrentUserProfilePhoto,
} from '../controllers/authController.js'

import {
  protect,
  authorizeRoles,
} from '../middleware/authMiddleware.js'

const router = express.Router()

// Google Gmail OAuth routes
router.get('/google', startGoogleAuth)
router.get('/google/callback', handleGoogleCallback)

// Registration API
router.post('/register', registerUser)

// Login API
router.post('/login', loginUser)

// Forgot Password APIs
router.post('/forgot-password', forgotPassword)
router.post('/verify-reset-otp', verifyResetOtp)
router.post('/reset-password', resetPassword)

// Profile Photo API
router.post(
  '/profile-photo',
  protect,
  uploadProfilePhoto,
  uploadCurrentUserProfilePhoto
)

// Protected profile API
router.get('/me', protect, getCurrentUser)
router.patch('/me', protect, updateCurrentUser)

// Seller-only protected route
router.get(
  '/seller-access',
  protect,
  authorizeRoles('seller'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Seller access granted successfully.',
      user: req.user,
    })
  }
)

export default router

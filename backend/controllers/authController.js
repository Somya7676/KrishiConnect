import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../models/User.js'
import { sendOTPEmail } from '../config/email.js'

// Register a new user
export const registerUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      confirmPassword,
      role,
    } = req.body

    // Check required fields
    if (!fullName || !email || !password || !confirmPassword || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      })
    }

    // Validate full name
    if (fullName.trim().length < 2 || fullName.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Full name must contain 2 to 80 characters.',
      })
    }

    // Validate email
    const normalizedEmail = email.trim().toLowerCase()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      })
    }

    // Validate password
    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and at most 72 bytes.',
      })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      })
    }

    // Validate user role
    const allowedRoles = ['farmer', 'buyer', 'seller', 'vendor']

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role.',
      })
    }

    // Check if email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    // Create user (password is hashed by User model)
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: typeof phone === 'string' ? phone.trim() : '',
      password,
      role,
    })

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Registration error:', error.message)

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create account. Please try again.',
    })
  }
}







// Login existing user
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      })
    }

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Validate email format
    const normalizedEmail = email.trim().toLowerCase()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Find user and explicitly include hashed password
    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Compare entered password with stored hash
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing in environment variables.')

      return res.status(500).json({
        success: false,
        message: 'Authentication service is not configured.',
      })
    }

    // Generate authentication token
    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET,
      {
        subject: user._id.toString(),
        expiresIn: '1d',
        issuer: 'krishiconnect-api',
        audience: 'krishiconnect-client',
      }
    )

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to login. Please try again.',
    })
  }
}







// Get currently logged-in user's profile
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      '_id fullName email phone role profileImage createdAt'
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'User profile fetched successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
        profileImage: user.profileImage,
      },
    })
  } catch (error) {
    console.error('Profile fetch error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch user profile.',
    })
  }
}


// Update currently logged-in user's profile
export const updateCurrentUser = async (req, res) => {
  try {
    const { fullName, phone } = req.body

    if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Full name must contain 2 to 80 characters.',
      })
    }

    if (typeof phone !== 'string' || (phone.trim() !== '' && !/^[0-9]{10}$/.test(phone.trim()))) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit phone number.',
      })
    }

    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    user.fullName = fullName.trim()
    user.phone = phone.trim()

    await user.save()

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
        profileImage: user.profileImage,
      },
    })
  } catch (error) {
    console.error('Profile update error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update profile.',
    })
  }
}


// Generate and send password reset OTP
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered email.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({ email: normalizedEmail })
    console.log('Forgot password user found:', !!user)

    // Avoid revealing whether an email is registered
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists, an OTP will be sent.',
      })
    }

    // Generate a cryptographically secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString()

    // Store only the OTP hash
    user.resetPasswordOtpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex')

    user.resetPasswordOtpExpires = new Date(Date.now() + 5 * 60 * 1000)
    user.resetPasswordOtpVerifiedUntil = undefined

    await user.save()


    console.log('Attempting to send OTP email to:', normalizedEmail)
    try {
      await sendOTPEmail(normalizedEmail, otp)
    } catch (emailError) {
      console.error('OTP email error:', emailError.message)

      user.resetPasswordOtpHash = undefined
      user.resetPasswordOtpExpires = undefined
      user.resetPasswordOtpVerifiedUntil = undefined
      await user.save()

      return res.status(500).json({
        success: false,
        message: 'Unable to send OTP. Please try again.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'If an account exists, an OTP will be sent.',
    })
  } catch (error) {
    console.error('Forgot password error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to process your request.',
    })
  }
}



// Verify password reset OTP
export const verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body

    if (
      !email ||
      typeof email !== 'string' ||
      !otp ||
      !/^\d{6}$/.test(String(otp))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid email and 6-digit OTP are required.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail,
    }).select(
      '+resetPasswordOtpHash +resetPasswordOtpExpires +resetPasswordOtpVerifiedUntil'
    )

    if (
      !user ||
      !user.resetPasswordOtpHash ||
      !user.resetPasswordOtpExpires ||
      user.resetPasswordOtpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: 'OTP is invalid or expired. Please request a new OTP.',
      })
    }

    const enteredOtpHash = crypto
      .createHash('sha256')
      .update(String(otp))
      .digest('hex')

    const isValid = crypto.timingSafeEqual(
      Buffer.from(enteredOtpHash, 'hex'),
      Buffer.from(user.resetPasswordOtpHash, 'hex')
    )

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect OTP.',
      })
    }

    user.resetPasswordOtpVerifiedUntil = new Date(Date.now() + 5 * 60 * 1000)
    user.resetPasswordOtpHash = undefined
    user.resetPasswordOtpExpires = undefined

    await user.save()

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully.',
    })
  } catch (error) {
    console.error('OTP verification error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify OTP.',
    })
  }
}



// Reset password after OTP verification
export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body

    if (
      !email ||
      typeof email !== 'string' ||
      typeof newPassword !== 'string' ||
      typeof confirmPassword !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      })
    }

    if (
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, 'utf8') > 72
    ) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters and at most 72 bytes.',
      })
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+resetPasswordOtpVerifiedUntil')

    if (
      !user ||
      !user.resetPasswordOtpVerifiedUntil ||
      user.resetPasswordOtpVerifiedUntil.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: 'OTP verification expired. Please verify your OTP again.',
      })
    }

    user.password = newPassword
    user.resetPasswordOtpHash = undefined
    user.resetPasswordOtpExpires = undefined
    user.resetPasswordOtpVerifiedUntil = undefined

    // User model automatically hashes the new password
    await user.save()

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please login with your new password.',
    })
  } catch (error) {
    console.error('Password reset error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to reset password.',
    })
  }
}


export const uploadCurrentUserProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a profile photo.',
      })
    }

    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      })
    }

    user.profileImage = `/uploads/${req.file.filename}`

    await user.save()

    return res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error('Profile photo upload error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to upload profile photo.',
    })
  }
}
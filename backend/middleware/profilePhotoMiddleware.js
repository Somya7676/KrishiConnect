import multer from 'multer'
import path from 'path'
import crypto from 'crypto'
import fs from 'fs'
import { fileURLToPath } from 'url'

const currentFile = fileURLToPath(import.meta.url)
const currentDirectory = path.dirname(currentFile)

const uploadDirectory = path.resolve(
  currentDirectory,
  '../uploads'
)

fs.mkdirSync(uploadDirectory, { recursive: true })

const allowedTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory)
  },

  filename: (_req, file, callback) => {
    const extension = allowedTypes[file.mimetype]
    const uniqueName = `profile-${crypto.randomUUID()}${extension}`

    callback(null, uniqueName)
  },
})

const fileFilter = (_req, file, callback) => {
  if (!allowedTypes[file.mimetype]) {
    return callback(
      new Error('Only JPEG, PNG and WEBP images are allowed.')
    )
  }

  callback(null, true)
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
})

export const uploadProfilePhoto = upload.single('profileImage')
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { google } from 'googleapis'

const getGoogleOAuthClient = () => {
  const redirectUri = process.env.GOOGLE_REDIRECT_URI

  if (
    !process.env.GOOGLE_CLIENT_ID ||
    !process.env.GOOGLE_CLIENT_SECRET ||
    !redirectUri
  ) {
    throw new Error('Google OAuth environment variables are missing.')
  }

  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  )
}

// Step 1: Generate Google authorization URL
export const startGoogleAuth = (_req, res) => {
  try {
    const oauth2Client = getGoogleOAuthClient()

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: ['https://www.googleapis.com/auth/gmail.send'],
    })

    res.redirect(authUrl)
  } catch (error) {
    console.error('Google auth URL error:', error.message)
    res.status(500).send('Unable to start Google authorization.')
  }
}

// Step 2: Handle Google's callback
export const handleGoogleCallback = async (req, res) => {
  try {
    const { code, error } = req.query

    if (error || !code) {
      return res.status(400).send('Google authorization was not completed.')
    }

    const oauth2Client = getGoogleOAuthClient()
    const { tokens } = await oauth2Client.getToken(code)

    if (!tokens.refresh_token) {
      return res.status(400).send(
        'Refresh token was not received. Please authorize again.'
      )
    }

    const envPath = path.resolve(process.cwd(), '.env')

    let envContent = ''

    try {
      envContent = await fs.readFile(envPath, 'utf8')
    } catch (readError) {
      if (readError.code !== 'ENOENT') throw readError
    }

    const tokenLine = `GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`

    if (/^GOOGLE_REFRESH_TOKEN=.*/m.test(envContent)) {
      envContent = envContent.replace(
        /^GOOGLE_REFRESH_TOKEN=.*/m,
        tokenLine
      )
    } else {
      envContent += `${envContent.endsWith('\n') || !envContent ? '' : '\n'}${tokenLine}\n`
    }

    await fs.writeFile(envPath, envContent, 'utf8')

    console.log('Google OAuth successful.')
    console.log('Refresh token securely saved in backend/.env.')

    res.send(
      'Google Gmail authorization successful. Refresh token saved securely.'
    )
  } catch (error) {
    console.error('Google OAuth callback error:', error.message)
    res.status(500).send('Google authorization failed.')
  }
}
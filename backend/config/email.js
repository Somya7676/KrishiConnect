import 'dotenv/config'
import { google } from 'googleapis'

const getGmailClient = () => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  )

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  })

  return google.gmail({
    version: 'v1',
    auth: oauth2Client,
  })
}

export const sendOTPEmail = async (email, otp) => {
  if (
    !process.env.GOOGLE_CLIENT_ID ||
    !process.env.GOOGLE_CLIENT_SECRET ||
    !process.env.GOOGLE_REFRESH_TOKEN
  ) {
    throw new Error('Google Gmail environment variables are missing.')
  }

  const gmail = getGmailClient()

  const from = process.env.EMAIL_USER

  const subject = 'KrishiConnect - Password Reset OTP'

  const message = [
    `From: KrishiConnect <${from}>`,
    `To: ${email}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=utf-8',
    '',
    `<div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>KrishiConnect Password Reset</h2>
      <p>Your password reset OTP is:</p>
      <h1 style="letter-spacing: 6px;">${otp}</h1>
      <p>This OTP is valid for <b>5 minutes</b>.</p>
      <p>If you did not request this, please ignore this email.</p>
    </div>`,
  ].join('\r\n')

  const encodedMessage = Buffer.from(message)
    .toString('base64url')



    let response

    try {
      response = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      })
    } catch (error) {
      console.error('Gmail API error details:', {
        message: error.message,
        status: error.response?.status,
        code: error.code,
        reason: error.response?.data?.error,
        description: error.response?.data?.error_description,
        errors: error.response?.data?.error?.errors,
      })

      throw new Error(
        `Gmail API failed (${error.response?.status || error.code || 'unknown'}): ${error.message}`
      )
    }



  console.log('OTP email sent successfully:', Boolean(response.data.id))

  return response.data
}
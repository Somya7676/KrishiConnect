import 'dotenv/config'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

console.log('RESEND_API_KEY loaded:', !!process.env.RESEND_API_KEY)

export const sendOTPEmail = async (email, otp) => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is missing.')
  }

  const { data, error } = await resend.emails.send({
    from: 'KrishiConnect <onboarding@resend.dev>',
    to: [email],
    subject: 'KrishiConnect - Password Reset OTP',
    text: `Your KrishiConnect password reset OTP is ${otp}. It is valid for 5 minutes. Do not share this OTP with anyone.`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>KrishiConnect Password Reset</h2>
        <p>Your password reset OTP is:</p>
        <h1 style="letter-spacing: 6px;">${otp}</h1>
        <p>This OTP is valid for <b>5 minutes</b>.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  })

  if (error) {
    console.error('Resend email error:', error)
    throw new Error(error.message || 'Unable to send OTP email.')
  }

  console.log('OTP email sent successfully:', data?.id)

  return data
}

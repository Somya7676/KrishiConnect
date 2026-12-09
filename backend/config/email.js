import 'dotenv/config'
import nodemailer from 'nodemailer';

console.log('EMAIL_USER loaded:', !!process.env.EMAIL_USER)
console.log(
  'EMAIL_APP_PASSWORD loaded:',
  !!process.env.EMAIL_APP_PASSWORD
)


const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export const sendOTPEmail = async (email, otp) => {
  return transporter.sendMail({
    from: `"KrishiConnect" <${process.env.EMAIL_USER}>`,
    to: email,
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
  });
};
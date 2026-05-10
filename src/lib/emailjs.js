import emailjs from '@emailjs/browser'

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

emailjs.init(PUBLIC_KEY)

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function sendOTPEmail(toEmail, toName, otp) {
  const expiry = new Date(Date.now() + 10 * 60 * 1000)
  const timeStr = expiry.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const templateParams = {
    to_email: toEmail,
    to_name: toName || toEmail.split('@')[0],
    otp: otp,
    passcode: otp,
    time: timeStr,
  }

  try {
    const result = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY)
    console.log('EmailJS success:', result)
    return result
  } catch (err) {
    console.error('EmailJS error:', err)
    const msg = err?.text || err?.message || JSON.stringify(err)
    throw new Error(`Failed to send OTP email: ${msg}`)
  }
}
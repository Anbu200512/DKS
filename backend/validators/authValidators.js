const { z } = require('zod');

const registerSchema = z.object({ body: z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) }) });
const loginSchema = z.object({ body: z.object({ email: z.string().email(), password: z.string().min(1) }) });
const googleSchema = z.object({ body: z.object({ credential: z.string().optional(), email: z.string().email().optional(), name: z.string().optional(), googleId: z.string().optional(), avatar: z.string().optional() }).refine((d) => d.credential || d.email, { message: 'Google credential or email required' }) });
const verifySchema = z.object({ body: z.object({ token: z.string().min(10) }) });
const forgotSchema = z.object({ body: z.object({ email: z.string().email() }) });
const verifyResetOtpSchema = z.object({ body: z.object({ email: z.string().email(), otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits') }) });
const resetSchema = z.object({ body: z.object({ email: z.string().email(), resetSession: z.string().min(20), password: z.string().min(8), confirmPassword: z.string().min(8) }).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] }) });

module.exports = { registerSchema, loginSchema, googleSchema, verifySchema, forgotSchema, verifyResetOtpSchema, resetSchema };

import { z } from 'zod'

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name is too long'),

    email: z.string().trim().email('Please enter a valid email'),

    phone: z
      .string()
      .trim()
      .refine((val) => {
        const digits = val.replace(/\D/g, '')
        return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'))
      }, 'Please enter a valid 10-digit US phone number'),

    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain an uppercase letter')
      .regex(/[a-z]/, 'Must contain a lowercase letter')
      .regex(/[0-9]/, 'Must contain a number'),

    confirmPassword: z.string(),

    acceptTerms: z.literal(true, {
      errorMap: () => ({
        message: 'You must accept the Terms & Privacy Policy',
      }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const signupDefaultValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
}

import { z } from 'zod'

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(50),
  lastName: z.string().trim().min(1, 'Last name is required').max(50),
  age: z.coerce.number({ invalid_type_error: 'Age is required' })
    .int('Age must be an integer').min(18, 'Age must be at least 18').max(100, 'Age must be 100 or less'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER'], { required_error: 'Gender is required' }),
  phoneNumber: z.string().trim().refine(
    (value) => /^[6-9]\d{9}$/.test(value) || /^\+[1-9]\d{7,14}$/.test(value),
    'Enter a valid 10-digit Indian number or E.164 international number',
  ),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .refine((value) => new TextEncoder().encode(value).length <= 72, 'Password must not exceed 72 bytes'),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(72),
})

import { z } from 'zod'
import type { User } from '../user.models'

export const loginSchema = z.object({
  username: z
    .string()
    .min(1, { message: 'Потребителското име е задължително.' }),
  password: z
    .string()
    .min(4, { message: 'Паролата трябва да е поне 4 символа.' }),
})

export type LoginData = z.infer<typeof loginSchema>

export type LoginResponse = {
  user: User
  token: string
}

export const registerSchema = z.object({
  password: z
    .string()
    .min(4, { message: 'Паролата трябва да е поне 4 символа.' }),
  email: z
    .string()
    .min(1, { message: 'Имейлът е задължителен.' })
    .email({ message: 'Невалиден имейл адрес.' }),
  fullName: z
    .string()
    .min(1, { message: 'Пълното име е задължително.' }),
  phone: z
    .string()
    .min(1, { message: 'Телефонният номер е задължителен.' }),
  address: z.string().optional(),
  purchaseDate: z.string().optional(),
  deviceSerialNumber: z.string().optional(),
})

export type RegisterData = z.infer<typeof registerSchema>

export type RegisterResponse = {
  user: User
  token: string
}
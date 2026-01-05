import { z } from 'zod'
import type { PaginatedData } from './paginated-data/paginated-data.model'
import type { Passport } from './passports.models'
import type { User } from './user.models'

export type Device = {
  serialNumber: string
  purchaseDate: string
  warrantyExpirationDate: string
  comment: string | null
  user: Omit<User, 'role'> | null
  passport: Passport
}

export const deviceFormSchema = z.object({
  deviceSerialNumber: z
    .string()
    .min(1, { message: 'Серийният номер на устройството е задължителен.' }),
  purchaseDate: z
    .string()
    .min(1, { message: 'Датата на покупка е задължителна.' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: 'Датата трябва да е във формат YYYY-MM-DD.',
    }),
})

export type DeviceFormData = z.infer<typeof deviceFormSchema>

export type DevicesIndexResponse = PaginatedData<Device>


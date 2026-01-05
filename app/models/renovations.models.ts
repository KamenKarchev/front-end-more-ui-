import { z } from 'zod'

export const renovationFormSchema = z.object({
  deviceSerialNumber: z
    .string()
    .min(1, { message: 'Серийният номер на устройството е задължителен.' }),
  description: z
    .string()
    .min(1, { message: 'Описанието е задължително.' }),
  renovationDate: z
    .string()
    .min(1, { message: 'Датата на ремонт е задължителна.' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: 'Датата трябва да е във формат YYYY-MM-DD.',
    }),
})

export type RenovationFormData = z.infer<typeof renovationFormSchema>


import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card'
import { Button } from '../ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '../ui/field'
import { Input } from '../ui/input'
import { Spinner } from '../ui/spinner'
import { Skeleton } from '../ui/skeleton'
import {
  renovationFormSchema,
  type RenovationFormData,
} from '~/models/renovations.models'

export type RenovationFormProps = {
  deviceSerialNumber: string
  isLoading?: boolean
  error?: string
  onSubmit: (data: RenovationFormData) => void | Promise<void>
  onCancel?: () => void
}

export function RenovationForm({
  deviceSerialNumber,
  isLoading = false,
  error,
  onSubmit,
  onCancel,
}: RenovationFormProps) {
  const form = useForm<RenovationFormData>({
    resolver: zodResolver(renovationFormSchema),
    defaultValues: {
      deviceSerialNumber,
      description: '',
      renovationDate: '',
    },
  })

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle className='text-2xl'>Добавяне на ремонт</CardTitle>
      </CardHeader>
      <CardContent>
        <form id='renovation-form' onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name='deviceSerialNumber'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='deviceSerialNumber'>
                    Сериен номер на устройството
                  </FieldLabel>
                  <Input
                    {...field}
                    id='deviceSerialNumber'
                    aria-invalid={fieldState.invalid}
                    placeholder='Сериен номер'
                    autoComplete='off'
                    disabled
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='description'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='description'>Описание</FieldLabel>
                  <Input
                    {...field}
                    id='description'
                    aria-invalid={fieldState.invalid}
                    placeholder='Описание на ремонта'
                    autoComplete='off'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='renovationDate'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='renovationDate'>Дата на ремонт</FieldLabel>
                  <Input
                    {...field}
                    id='renovationDate'
                    type='date'
                    aria-invalid={fieldState.invalid}
                    placeholder='Дата на ремонт'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          {error && (
            <p className='text-sm text-red-500 text-center mt-4'>{error}</p>
          )}
        </form>
      </CardContent>
      <CardFooter className='flex gap-2 justify-end'>
        {onCancel && (
          <Button type='button' variant='outline' onClick={onCancel}>
            Откажи
          </Button>
        )}
        <Button type='submit' form='renovation-form' disabled={isLoading}>
          {isLoading && <Spinner />}
          Добави ремонт
        </Button>
      </CardFooter>
    </Card>
  )
}

export function RenovationFormSkeleton() {
  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <Skeleton className='h-8 w-64' />
      </CardHeader>
      <CardContent>
        <div className='space-y-6'>
          <div className='space-y-2'>
            <Skeleton className='h-4 w-48' />
            <Skeleton className='h-10 w-full' />
          </div>
          <div className='space-y-2'>
            <Skeleton className='h-4 w-32' />
            <Skeleton className='h-10 w-full' />
          </div>
          <div className='space-y-2'>
            <Skeleton className='h-4 w-32' />
            <Skeleton className='h-10 w-full' />
          </div>
        </div>
      </CardContent>
      <CardFooter className='flex gap-2 justify-end'>
        <Skeleton className='h-10 w-20' />
        <Skeleton className='h-10 w-32' />
      </CardFooter>
    </Card>
  )
}


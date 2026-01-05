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
  deviceFormSchema,
  type DeviceFormData,
} from '~/models/devices.models'

export type DeviceFormProps = {
  isLoading?: boolean
  error?: string
  onSubmit: (data: DeviceFormData) => void | Promise<void>
  onCancel?: () => void
}

export function DeviceForm({
  isLoading = false,
  error,
  onSubmit,
  onCancel,
}: DeviceFormProps) {
  const form = useForm<DeviceFormData>({
    resolver: zodResolver(deviceFormSchema),
    defaultValues: {
      deviceSerialNumber: '',
      purchaseDate: '',
    },
  })

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle className='text-2xl'>Регистрация на устройство</CardTitle>
      </CardHeader>
      <CardContent>
        <form id='device-form' onSubmit={form.handleSubmit(onSubmit)}>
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
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name='purchaseDate'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='purchaseDate'>Дата на покупка</FieldLabel>
                  <Input
                    {...field}
                    id='purchaseDate'
                    type='date'
                    aria-invalid={fieldState.invalid}
                    placeholder='Дата на покупка'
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
        <Button type='submit' form='device-form' disabled={isLoading}>
          {isLoading && <Spinner />}
          Регистрирай
        </Button>
      </CardFooter>
    </Card>
  )
}

export function DeviceFormSkeleton() {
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
        </div>
      </CardContent>
      <CardFooter className='flex gap-2 justify-end'>
        <Skeleton className='h-10 w-20' />
        <Skeleton className='h-10 w-32' />
      </CardFooter>
    </Card>
  )
}


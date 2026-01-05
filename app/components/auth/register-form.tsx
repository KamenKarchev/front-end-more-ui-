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
import { Link, useNavigate } from 'react-router'
import { useAuth } from './auth-provider'
import { useEffect } from 'react'
import useFetch from '~/lib/hooks/use-fetch.hook'
import { getApiUrl } from '~/lib/utils'
import {
  registerSchema,
  type RegisterData,
  type LoginResponse,
} from '~/models/auth/auth.models'
import { Spinner } from '../ui/spinner'

export function RegisterForm() {
  const navigate = useNavigate()
  const { isAuthenticated, login } = useAuth()

  const { fetch, isLoadingRef, error } = useFetch<void>()
  const { fetch: loginFetch, isLoadingRef: loginLoadingRef } = useFetch<LoginResponse>()

  const form = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      password: '',
      email: '',
      fullName: '',
      phone: '',
      address: undefined,
      purchaseDate: undefined,
      deviceSerialNumber: undefined,
    },
  })

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const onSubmit = async (data: RegisterData) => {
    if (isLoadingRef.current) {
      return
    }

    try {
      const apiUrl = getApiUrl('/users/registration')

      // Format data to match API expectations (UserCreateVO)
      const apiData = {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        address: data.address || null,
        purchaseDate: data.purchaseDate || null,
        deviceSerialNumber: data.deviceSerialNumber || null,
      }

      await fetch(apiUrl, 'POST', apiData)

      // After successful registration, automatically log in the user
      if (loginLoadingRef.current) {
        return
      }

      try {
        const loginUrl = getApiUrl('/users/login')
        const loginData = {
          username: data.email, // Use email as username for login
          password: data.password,
        }

        const authResponse = await loginFetch(loginUrl, 'POST', loginData)

        login(authResponse)

        navigate('/', { replace: true })
      } catch (loginErr) {
        console.error('Auto-login error:', loginErr)
        // If auto-login fails, redirect to login page
        navigate('/login', { replace: true })
      }
    } catch (err) {
      console.error('Register error:', err)
      return
    }
  }

  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        <CardTitle className='text-center'>Регистрация</CardTitle>
      </CardHeader>
      <CardContent>
        <form id='register-form' onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name='email'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='email'>Имейл</FieldLabel>
                  <Input
                    {...field}
                    id='email'
                    type='email'
                    aria-invalid={fieldState.invalid}
                    placeholder='Имейл'
                    autoComplete='email'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name='fullName'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='fullName'>Пълно име</FieldLabel>
                  <Input
                    {...field}
                    id='fullName'
                    aria-invalid={fieldState.invalid}
                    placeholder='Пълно име'
                    autoComplete='name'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name='phone'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='phone'>Телефонен номер</FieldLabel>
                  <Input
                    {...field}
                    id='phone'
                    type='tel'
                    aria-invalid={fieldState.invalid}
                    placeholder='Телефонен номер'
                    autoComplete='tel'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name='password'
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor='password'>Парола</FieldLabel>
                  <Input
                    {...field}
                    id='password'
                    aria-invalid={fieldState.invalid}
                    placeholder='Парола'
                    type='password'
                    autoComplete='off'
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          {error && (
            <p className='text-sm text-red-500 text-center'>{error.message}</p>
          )}
        </form>
      </CardContent>
      <CardFooter className='flex flex-col gap-2'>
        <Field orientation='horizontal'>
          <Button
            className='w-full'
            type='submit'
            form='register-form'
            disabled={isLoadingRef.current || loginLoadingRef.current}
          >
            {(isLoadingRef.current || loginLoadingRef.current) && <Spinner />}
            Регистрация
          </Button>
        </Field>
        <div className='text-center text-sm'>
          <span>Вече имате акаунт? </span>
          <Link
            to='/login'
            className='text-blue-600 hover:text-blue-800 underline'
          >
            Влезте
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}


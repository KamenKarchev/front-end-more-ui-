import { redirect, useLoaderData, Link } from 'react-router'
import { fetchApi } from '~/lib/api'
import type { Route } from './+types/devices'
import type { DevicesIndexResponse } from '~/models/devices.models'
import {
  buildPaginatedQueryString,
  clearAuthFromSession,
  getApiUrl,
  getAuthTokenFromSession,
} from '~/lib/utils'
import { UnauthorizedError } from '~/models/response-errors/unauthorized-error'
import type { ReactNode } from 'react'
import {
  DevicesIndexTable,
  DevicesIndexTableSkeleton,
} from '~/devices/devices-index-table'
import { useAuth } from '~/components/auth/auth-provider'
import { Button } from '~/components/ui/button'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'React Router App' },
    { name: 'description', content: 'Устройства' },
  ]
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const token = getAuthTokenFromSession()

  const url = new URL(request.url)

  try {
    const response = await fetchApi<DevicesIndexResponse>(
      getApiUrl(`/devices?${buildPaginatedQueryString(url)}`),
      'GET',
      token
    )

    return response
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      clearAuthFromSession()

      throw redirect('/login')
    }

    throw error
  }
}

export function HydrateFallback() {
  return (
    <DevicesPage>
      <DevicesIndexTableSkeleton />
    </DevicesPage>
  )
}

export default function Devices() {
  const loaderData = useLoaderData<typeof clientLoader>()
  const { user } = useAuth()

  return (
    <DevicesPage>
      {(user?.role === 'USER' || user?.role === 'ADMIN') && (
        <div className='mb-4'>
          <Button asChild>
            <Link to='/devices/create'>Регистрирай устройство</Link>
          </Button>
        </div>
      )}
      <DevicesIndexTable data={loaderData} />
    </DevicesPage>
  )
}

type DevicesPageProps = {
  children?: ReactNode
}

function DevicesPage({ children }: DevicesPageProps) {
  return (
    <>
      <h1 className='text-2xl font-bold mb-4'>Устройства</h1>
      {children}
    </>
  )
}


import { DeviceCreate } from '~/devices/device-create'
import type { Route } from './+types/device-create'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'React Router App' },
    { name: 'description', content: 'Регистрация на устройство' },
  ]
}

export default function DeviceCreatePage() {
  return (
    <>
      <h1 className='text-2xl font-bold mb-4'>Регистрация на устройство</h1>
      <DeviceCreate />
    </>
  )
}


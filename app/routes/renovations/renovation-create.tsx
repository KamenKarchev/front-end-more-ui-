import { RenovationCreate } from '~/renovations/renovation-create'
import type { Route } from './+types/renovation-create'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'React Router App' },
    { name: 'description', content: 'Добавяне на ремонт' },
  ]
}

export default function RenovationCreatePage() {
  return (
    <>
      <h1 className='text-2xl font-bold mb-4'>Добавяне на ремонт</h1>
      <RenovationCreate />
    </>
  )
}


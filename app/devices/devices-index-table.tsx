import {
  PaginatedTable,
  PaginatedTableSkeleton,
} from '~/components/core/paginated-table'
import type { PaginatedTableColumn } from '~/models/paginated-data/paginated-data.model'
import type { Device, DevicesIndexResponse } from '~/models/devices.models'
import { useAuth } from '~/components/auth/auth-provider'
import { useMemo } from 'react'
import { Button } from '~/components/ui/button'
import { Link } from 'react-router'
import { WrenchIcon } from 'lucide-react'

type DevicesIndexTableProps = {
  data: DevicesIndexResponse
}

const baseColumns: PaginatedTableColumn<Device>[] = [
  {
    key: 'serialNumber',
    header: 'Сериен номер',
  },
  {
    key: 'purchaseDate',
    header: 'Дата на покупка',
  },
  {
    key: 'warrantyExpirationDate',
    header: 'Валидност на гаранцията',
  },
  {
    key: 'comment',
    header: 'Коментар',
    cell: (device) => device.comment || '-',
  },
  {
    key: 'passport',
    header: 'Паспорт',
    cell: (device) => device.passport.name,
  },
]

const userColumn: PaginatedTableColumn<Device> = {
  key: 'user',
  header: 'Потребител',
  cell: (device) => device.user?.fullName || '-',
}

const actionsColumn: PaginatedTableColumn<Device> = {
  key: 'actions',
  header: 'Действия',
  cell: (device) => (
    <div className='flex gap-1' onClick={(e) => e.stopPropagation()}>
      <Button
        size='sm'
        variant='outline'
        asChild
      >
        <Link to={`/renovations/create?deviceSerialNumber=${encodeURIComponent(device.serialNumber)}`}>
          <WrenchIcon className='h-4 w-4 mr-1' />
          Ремонт
        </Link>
      </Button>
    </div>
  ),
}

export function DevicesIndexTable({ data }: DevicesIndexTableProps) {
  const { user } = useAuth()

  const columns = useMemo(() => {
    const cols = [...baseColumns, actionsColumn]
    if (user?.role === 'ADMIN') {
      cols.splice(-1, 0, userColumn) // Insert user column before actions
    }
    return cols
  }, [user?.role])

  return <PaginatedTable data={data} columns={columns} isSearchable />
}

export function DevicesIndexTableSkeleton() {
  const { user } = useAuth()
  // baseColumns + actionsColumn + (userColumn if admin)
  const columnCount = user?.role === 'ADMIN' ? baseColumns.length + 2 : baseColumns.length + 1
  
  return <PaginatedTableSkeleton columns={columnCount} rows={10} />
}


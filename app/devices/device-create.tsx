import { useNavigate } from 'react-router'
import { DeviceForm } from '~/components/devices/device-form'
import useFetch from '~/lib/hooks/use-fetch.hook'
import { getApiUrl } from '~/lib/utils'
import type { Device, DeviceFormData } from '~/models/devices.models'
import { useAuth } from '~/components/auth/auth-provider'
import { UnauthorizedError } from '~/models/response-errors/unauthorized-error'
import { useState } from 'react'

export function DeviceCreate() {
  const navigate = useNavigate()
  const { token, isLoading: isAuthLoading } = useAuth()
  const { fetch, isLoadingRef, error } = useFetch<Device>()
  const [authError, setAuthError] = useState<string | null>(null)

  const handleSubmit = async (data: DeviceFormData) => {
    // Clear any previous auth errors
    setAuthError(null)
    
    // Debug logging to verify token availability
    console.log('Device create submit - Token available:', !!token, 'Auth loading:', isAuthLoading, 'Is loading:', isLoadingRef.current)
    
    // Validate token availability before submission
    if (isLoadingRef.current) {
      console.warn('Device create blocked - request already in progress')
      return
    }
    
    if (isAuthLoading) {
      console.warn('Device create blocked - auth still loading')
      setAuthError('Моля изчакайте, докато се зареди автентикацията.')
      return
    }
    
    if (!token) {
      console.warn('Device create blocked - no token available')
      setAuthError('Не сте автентикирани. Моля, влезте отново в системата.')
      return
    }

    try {
      const apiUrl = getApiUrl('/devices')
      console.log('Making API call to:', apiUrl, 'with token:', token ? 'present' : 'missing')

      await fetch(apiUrl, 'POST', data)

      console.log('Device created successfully')
      navigate('/devices', { replace: true })
    } catch (err) {
      console.error('Create device error:', err)
      
      // Handle unauthorized errors specifically
      if (err instanceof UnauthorizedError) {
        setAuthError('Сесията ви е изтекла. Моля, влезте отново в системата.')
        // The useFetch hook will handle navigation to login, but we show a message first
      }
      // Other errors are already handled by the useFetch hook and will be displayed via error?.message
    }
  }

  const handleCancel = () => {
    navigate('/devices')
  }

  // Combine error messages - prioritize auth error, then API error
  const displayError = authError || error?.message || null

  return (
    <DeviceForm
      isLoading={isLoadingRef.current || isAuthLoading || !token}
      error={displayError}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}


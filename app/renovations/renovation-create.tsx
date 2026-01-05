import { useNavigate, useSearchParams } from 'react-router'
import { RenovationForm } from '~/components/renovations/renovation-form'
import useFetch from '~/lib/hooks/use-fetch.hook'
import { getApiUrl } from '~/lib/utils'
import type { RenovationFormData } from '~/models/renovations.models'
import { useAuth } from '~/components/auth/auth-provider'
import { UnauthorizedError } from '~/models/response-errors/unauthorized-error'
import { useState, useEffect } from 'react'

type RenovationResponse = {
  id: number
  deviceSerialNumber: string
  description: string
  renovationDate: string
}

export function RenovationCreate() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { token, isLoading: isAuthLoading } = useAuth()
  const { fetch, isLoadingRef, error } = useFetch<RenovationResponse>()
  const [authError, setAuthError] = useState<string | null>(null)
  
  const deviceSerialNumber = searchParams.get('deviceSerialNumber') || ''

  useEffect(() => {
    if (!deviceSerialNumber) {
      console.warn('RenovationCreate - No deviceSerialNumber in query params, redirecting to devices')
      navigate('/devices', { replace: true })
    }
  }, [deviceSerialNumber, navigate])

  const handleSubmit = async (data: RenovationFormData) => {
    // Clear any previous auth errors
    setAuthError(null)
    
    // Debug logging to verify token availability
    console.log('Renovation create submit - Token available:', !!token, 'Auth loading:', isAuthLoading, 'Is loading:', isLoadingRef.current)
    
    // Validate token availability before submission
    if (isLoadingRef.current) {
      console.warn('Renovation create blocked - request already in progress')
      return
    }
    
    if (isAuthLoading) {
      console.warn('Renovation create blocked - auth still loading')
      setAuthError('Моля изчакайте, докато се зареди автентикацията.')
      return
    }
    
    if (!token) {
      console.warn('Renovation create blocked - no token available')
      setAuthError('Не сте автентикирани. Моля, влезте отново в системата.')
      return
    }

    try {
      const apiUrl = getApiUrl('/renovations')
      console.log('Making API call to:', apiUrl, 'with token:', token ? 'present' : 'missing')

      await fetch(apiUrl, 'POST', data)

      console.log('Renovation created successfully')
      navigate('/devices', { replace: true })
    } catch (err) {
      console.error('Create renovation error:', err)
      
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

  if (!deviceSerialNumber) {
    return null // Will redirect in useEffect
  }

  return (
    <RenovationForm
      deviceSerialNumber={deviceSerialNumber}
      isLoading={isLoadingRef.current || isAuthLoading || !token}
      error={displayError}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}


import type { FetchMethod } from '~/models/fetch/fetch.models'
import { UnauthorizedError } from '~/models/response-errors/unauthorized-error'

export async function fetchApi<TData = unknown>(
  input: URL | RequestInfo,
  method: FetchMethod = 'GET',
  token: string | null,
  body?: Record<string, unknown>,
  init?: RequestInit | undefined
) {
  // Build headers with proper order to ensure Authorization is not overridden
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  // Add Authorization header if token exists
  if (token) {
    const trimmedToken = token.trim()
    
    // Check for whitespace issues
    const hasLeadingWhitespace = token !== token.trimStart()
    const hasTrailingWhitespace = token !== token.trimEnd()
    const hasInternalWhitespace = /\s/.test(trimmedToken)
    
    // Verify token format (JWT tokens typically have 3 parts separated by dots)
    const isJWTFormat = trimmedToken.split('.').length === 3
    const tokenParts = trimmedToken.split('.')
    
    headers['Authorization'] = `Bearer ${trimmedToken}`
    
    // Log token info (masked for security)
    const tokenPreview = trimmedToken.length > 10 
      ? `${trimmedToken.substring(0, 4)}...${trimmedToken.substring(trimmedToken.length - 4)}`
      : '***'
    
    console.log('fetchApi - Token format verification:', {
      hasToken: true,
      tokenLength: trimmedToken.length,
      originalLength: token.length,
      tokenPreview,
      hasLeadingWhitespace,
      hasTrailingWhitespace,
      hasInternalWhitespace,
      isJWTFormat,
      tokenPartCount: tokenParts.length,
      partLengths: tokenParts.map(p => p.length),
      authorizationHeaderFormat: `Bearer ${tokenPreview}`,
      trimmedCorrectly: token !== trimmedToken,
    })
    
    // Warn if there are whitespace issues
    if (hasLeadingWhitespace || hasTrailingWhitespace) {
      console.warn('fetchApi - Token has leading/trailing whitespace that was trimmed')
    }
    if (hasInternalWhitespace) {
      console.error('fetchApi - Token has internal whitespace - this is invalid!')
    }
    if (!isJWTFormat && trimmedToken.length > 0) {
      console.warn('fetchApi - Token does not appear to be in JWT format (expected 3 parts separated by dots)')
    }
  } else {
    console.log('fetchApi - No token provided')
  }

  // Store Authorization header before applying init headers to detect overrides
  const authBeforeInit = headers['Authorization']
  
  // Apply any headers from init (this could potentially override Authorization)
  // Only merge if init.headers is a plain object (not Headers object or array)
  if (init?.headers && typeof init.headers === 'object' && !(init.headers instanceof Headers) && !Array.isArray(init.headers)) {
    const initHeaders = init.headers as Record<string, string>
    console.log('fetchApi - Init headers provided:', Object.keys(initHeaders))
    
    // Check if init headers contain Authorization
    if ('Authorization' in initHeaders || 'authorization' in initHeaders) {
      const initAuth = initHeaders['Authorization'] || initHeaders['authorization']
      console.warn('fetchApi - WARNING: Init headers contain Authorization header:', {
        initAuthValue: initAuth ? (initAuth.length > 20 ? `${initAuth.substring(0, 10)}...` : '***') : 'null/empty',
        willOverride: true,
      })
    }
    
    Object.assign(headers, initHeaders)
    
    // Verify Authorization header after merge
    const authAfterInit = headers['Authorization']
    if (authBeforeInit && authAfterInit !== authBeforeInit) {
      console.error('fetchApi - ERROR: Authorization header was overridden by init headers!', {
        before: authBeforeInit.substring(0, 15) + '...',
        after: authAfterInit ? authAfterInit.substring(0, 15) + '...' : 'null',
      })
    } else if (authBeforeInit && authAfterInit === authBeforeInit) {
      console.log('fetchApi - Authorization header preserved after init headers merge')
    }
  } else if (init?.headers) {
    console.log('fetchApi - Init headers provided but not a plain object (Headers object or array), will be overridden')
  }

  // Log final headers (mask Authorization value)
  const loggedHeaders = { ...headers }
  if (loggedHeaders['Authorization']) {
    const authValue = loggedHeaders['Authorization']
    const maskedAuth = authValue.length > 20
      ? `${authValue.substring(0, 10)}...${authValue.substring(authValue.length - 4)}`
      : 'Bearer ***'
    loggedHeaders['Authorization'] = maskedAuth
  }
  console.log('fetchApi - Final headers being sent:', {
    ...loggedHeaders,
    headerCount: Object.keys(headers).length,
    hasAuthorization: !!headers['Authorization'],
  })

  // Build RequestInit, excluding headers and method from init since we set them explicitly
  const { headers: _, method: __, ...restInit } = init ?? {}
  const internalInit: RequestInit = {
    ...restInit,
    method,
    headers,
  }

  if (body) {
    internalInit.body = JSON.stringify(body)
  }

  console.log('fetchApi - Making request:', {
    url: input,
    method,
    hasBody: !!body,
    hasAuthHeader: !!headers['Authorization'],
  })

  const response = await fetch(input, internalInit)

  // Log response status for debugging
  console.log('fetchApi - Response received:', {
    url: input,
    method,
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    hasAuthHeader: !!headers['Authorization'],
  })

  if (response.status === 401) {
    console.error('fetchApi - 401 Unauthorized error:', {
      url: input,
      method,
      hadAuthHeader: !!headers['Authorization'],
      authHeaderPreview: headers['Authorization'] 
        ? headers['Authorization'].substring(0, 20) + '...' 
        : 'none',
    })
    throw new UnauthorizedError()
  }

  if (method === 'DELETE') {
    if (!response.ok) {
      throw new Error('Request failed')
    }

    return {} as TData
  }

  const data = (await response.json()) as TData

  if (!response.ok) {
    throw new Error('Request failed')
  }

  return data
}

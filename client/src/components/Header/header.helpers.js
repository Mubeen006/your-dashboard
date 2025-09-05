// Header utility functions and helpers

export const formatUserName = (firstName, lastName) => {
  if (!firstName && !lastName) return 'User'
  return `${firstName || ''} ${lastName || ''}`.trim()
}

export const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : ''
  const last = lastName ? lastName.charAt(0).toUpperCase() : ''
  return first + last || 'U'
}
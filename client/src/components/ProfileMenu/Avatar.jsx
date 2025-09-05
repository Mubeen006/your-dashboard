import { getInitials } from '../Header/header.helpers'

const Avatar = ({ user, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-base',
  }

  const initials = getInitials(user?.firstName, user?.lastName)

  return (
    <div className={`${sizeClasses[size]} bg-blue-600 rounded-full flex items-center justify-center text-white font-medium`}>
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={user.name || 'User'}
          className="w-full h-full rounded-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}

export default Avatar
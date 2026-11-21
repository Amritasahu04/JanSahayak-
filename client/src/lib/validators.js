const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  if (!value) return 'Email is required'
  if (!EMAIL_RE.test(String(value).trim())) return 'Enter a valid email address'
  return null
}

export function validatePassword(value) {
  if (!value) return 'Password is required'
  if (String(value).length < 8) return 'Password must be at least 8 characters'
  return null
}

export function passwordStrength(value) {
  const v = String(value || '')
  let score = 0
  if (v.length >= 8) score += 1
  if (v.length >= 12) score += 1
  if (/[A-Z]/.test(v)) score += 1
  if (/[0-9]/.test(v)) score += 1
  if (/[^A-Za-z0-9]/.test(v)) score += 1
  const levels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent']
  return { score, label: levels[Math.min(score, levels.length - 1)] }
}

export function validateName(value) {
  if (!value || String(value).trim().length < 2) {
    return 'Name must be at least 2 characters'
  }
  if (String(value).trim().length > 100) return 'Name is too long'
  return null
}

export function validateLogin(values) {
  const errors = {}
  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError
  if (!values.password) errors.password = 'Password is required'
  return errors
}

export function validateRegister(values) {
  const errors = {}
  const nameError = validateName(values.name)
  if (nameError) errors.name = nameError
  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError
  const passwordError = validatePassword(values.password)
  if (passwordError) errors.password = passwordError
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match'
  }
  if (!values.terms) errors.terms = 'Please accept the terms to continue'
  return errors
}

export function validateComplaint(values) {
  const errors = {}
  const title = String(values.title || '').trim()
  if (title.length < 5) errors.title = 'Title must be at least 5 characters'
  else if (title.length > 120) errors.title = 'Title cannot exceed 120 characters'

  if (!values.category) errors.category = 'Select a category'

  const description = String(values.description || '').trim()
  if (description.length < 10) errors.description = 'Please describe the issue in at least 10 characters'
  else if (description.length > 2000) errors.description = 'Description cannot exceed 2000 characters'

  if (!String(values.area || '').trim()) errors.area = 'Area / locality is required'
  if (!String(values.city || '').trim()) errors.city = 'City is required'

  const lat = Number(values.latitude)
  const lng = Number(values.longitude)
  if (Number.isNaN(lat) || lat < -90 || lat > 90) {
    errors.latitude = 'Pick a valid location on the map'
  }
  if (Number.isNaN(lng) || lng < -180 || lng > 180) {
    errors.longitude = 'Pick a valid location on the map'
  }
  return errors
}

export function validateContact(values) {
  const errors = {}
  const nameError = validateName(values.name)
  if (nameError) errors.name = nameError
  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError
  if (!values.subject) errors.subject = 'Choose a subject'
  const message = String(values.message || '').trim()
  if (message.length < 10) errors.message = 'Message must be at least 10 characters'
  else if (message.length > 1500) errors.message = 'Message is too long'
  return errors
}

export function validateDepartment(values) {
  const errors = {}
  const name = String(values.name || '').trim()
  if (name.length < 2) errors.name = 'Department name must be at least 2 characters'
  else if (name.length > 100) errors.name = 'Name cannot exceed 100 characters'
  if (String(values.description || '').length > 500) errors.description = 'Description is too long'
  if (!values.supportedCategories || values.supportedCategories.length === 0) {
    errors.supportedCategories = 'Select at least one supported category'
  }
  return errors
}

export const hasErrors = (errors) => Object.keys(errors).length > 0

export function applyServerErrors(result) {
  if (!result || typeof result !== 'object') return {}
  if (Array.isArray(result.errors)) {
    return result.errors.reduce((acc, item) => {
      if (item && item.field) acc[item.field] = item.message
      return acc
    }, {})
  }
  return {}
}

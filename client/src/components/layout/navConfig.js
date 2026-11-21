import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  Users,
  BarChart3,
  Map,
  Sparkles,
  PlusCircle,
  Bell,
  UserRound,
} from 'lucide-react'

export const ADMIN_NAV = [
  {
    group: 'Operations',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
      { to: '/admin/departments', label: 'Departments', icon: Building2 },
      { to: '/admin/users', label: 'Users', icon: Users },
    ],
  },
  {
    group: 'Intelligence',
    items: [
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/admin/map', label: 'City Map', icon: Map },
      { to: '/admin/intelligence', label: 'Civic Intelligence', icon: Sparkles },
    ],
  },
  {
    group: 'Account',
    items: [{ to: '/notifications', label: 'Notifications', icon: Bell, badge: true }],
  },
]

export const CITIZEN_NAV = [
  {
    group: 'My Civic Space',
    items: [
      { to: '/citizen', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/citizen/complaints/new', label: 'Report an Issue', icon: PlusCircle },
      { to: '/citizen/complaints', label: 'My Complaints', icon: ClipboardList },
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
      { to: '/citizen/profile', label: 'Profile', icon: UserRound },
    ],
  },
]

export function navFor(role) {
  return role === 'admin' ? ADMIN_NAV : CITIZEN_NAV
}

export function findNavLabel(config, pathname) {
  for (const group of config) {
    for (const item of group.items) {
      if (item.end ? pathname === item.to : pathname.startsWith(item.to)) {
        return item.label
      }
    }
  }
  return null
}

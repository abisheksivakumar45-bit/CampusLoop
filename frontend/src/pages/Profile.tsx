import { useState } from 'react'
import { User, Mail, Shield, Hash, Building2, Calendar, Phone, Star, Edit2, X, Loader2 } from 'lucide-react'
import { authAPI } from '../services/auth'
import { useAuthStore } from '../stores/authStore'

export default function Profile() {
  const { user, setUser } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    department: user?.department || '',
    year_of_study: user?.year_of_study || 0,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'year_of_study' ? parseInt(value) || 0 : value,
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data } = await authAPI.updateMe(formData)
      setUser(data)
      setEditing(false)
    } catch {} finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      full_name: user?.full_name || '',
      phone: user?.phone || '',
      department: user?.department || '',
      year_of_study: user?.year_of_study || 0,
    })
    setEditing(false)
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500 dark:text-gray-400">No user data available</p>
      </div>
    )
  }

  const infoItems = [
    { icon: <Mail className="w-5 h-5" />, label: 'Email', value: user.email },
    { icon: <Shield className="w-5 h-5" />, label: 'Role', value: user.role },
    { icon: <Hash className="w-5 h-5" />, label: 'Student ID', value: user.student_id },
    { icon: <Building2 className="w-5 h-5" />, label: 'Department', value: user.department },
    { icon: <Calendar className="w-5 h-5" />, label: 'Year of Study', value: user.year_of_study?.toString() },
    { icon: <Phone className="w-5 h-5" />, label: 'Phone', value: user.phone },
    { icon: <Star className="w-5 h-5" />, label: 'Trust Score', value: user.trust_score?.toString() },
  ]

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card overflow-hidden p-0">
        <div className="bg-gradient-to-r from-primary-600 to-campus-purple h-24" />
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-10 mb-6">
            <div className="w-20 h-20 rounded-full bg-white dark:bg-gray-700 border-4 border-white dark:border-gray-800 flex items-center justify-center shadow-lg">
              <User className="w-10 h-10 text-gray-400 dark:text-gray-500" />
            </div>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-secondary text-sm flex items-center gap-2">
                <Edit2 className="w-4 h-4" /> Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                <input type="text" name="department" value={formData.department} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year of Study</label>
                <input type="number" name="year_of_study" value={formData.year_of_study} onChange={handleChange} className="input-field" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleCancel} className="btn-secondary flex-1 flex items-center justify-center gap-2">
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.full_name}</h2>
              <div className="space-y-3">
                {infoItems.map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="text-gray-400 dark:text-gray-500">{item.icon}</div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.value || '-'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

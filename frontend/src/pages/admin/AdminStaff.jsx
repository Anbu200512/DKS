import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';

export default function AdminStaff() {
  const [data, setData] = useState({ users: [], permissions: [] });
  useEffect(() => { api.get('/admin/staff').then((r) => setData(r.data.data)).catch(() => {}); }, []);

  return (
    <AdminPage title="Staff" subtitle="Admin users and permission records.">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="font-heading text-2xl text-ink">Admin Users</p>
          <div className="mt-4 space-y-3">
            {(data.users || []).map((u) => (
              <div key={u._id} className="flex items-center justify-between rounded-xl border border-line p-4">
                <div><p className="font-medium text-ink">{u.name}</p><p className="text-sm text-muted">{u.email}</p></div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${u.isBlocked ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span>
              </div>
            ))}
            {!data.users?.length && <p className="text-sm text-muted">No staff users.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center gap-2"><Shield size={18} className="text-accent" /><p className="font-heading text-2xl text-ink">Permissions</p></div>
          <p className="mt-2 text-sm text-muted">Permission records are managed by backend `StaffPermission`. Granular UI editing can be added when role matrix requirements are finalized.</p>
          <div className="mt-4 space-y-3">
            {(data.permissions || []).map((p) => (
              <div key={p._id} className="rounded-xl border border-line p-4 text-sm">
                <p className="font-medium text-ink">{p.user?.name || p.user?.email || 'Staff'}</p>
                <p className="mt-1 text-muted">{Array.isArray(p.permissions) && p.permissions.length ? p.permissions.join(', ') : 'No explicit permissions stored'}</p>
              </div>
            ))}
            {!data.permissions?.length && <p className="text-sm text-muted">No permission records yet.</p>}
          </div>
        </div>
      </div>
    </AdminPage>
  );
}

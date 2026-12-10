import React, { useState } from 'react';
import { Plus, KeyRound, Trash2, Eye, X, Copy } from 'lucide-react';
import { ActivityLog, AppUser, Role } from '../../types';

interface AdminUsersPageProps {
  users: AppUser[];
  activity: ActivityLog[];
  onCreateUser: (user: AppUser, tempPass: string) => void;
  onToggleStatus: (id: string) => void;
  onDeleteUser: (id: string) => void;
  onCopy: (text: string) => void;
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = ({
  users,
  activity,
  onCreateUser,
  onToggleStatus,
  onDeleteUser,
  onCopy,
}) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('USER');
  const [tempPass, setTempPass] = useState('Craft@2026');
  const [canDownload, setCanDownload] = useState(true);
  const [canShare, setCanShare] = useState(true);
  const [canRefresh, setCanRefresh] = useState(false);
  const [createdCreds, setCreatedCreds] = useState<string | null>(null);
  const [viewUser, setViewUser] = useState<AppUser | null>(null);

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$';
    let pass = '';
    for (let i = 0; i < 10; i++) pass += chars[Math.floor(Math.random() * chars.length)];
    setTempPass(pass);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: AppUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      role,
      status: 'Active',
      lastLogin: 'Never',
      createdOn: 'Today',
      permissions: { canDownload, canShare, canRefresh },
    };
    onCreateUser(newUser, tempPass);
    setCreatedCreds(`Email: ${email} | Password: ${tempPass}`);
    setCreateOpen(false);
    setName('');
    setEmail('');
    setPhone('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Users Management</h1>
          <p className="text-xs text-[#475569]">
            Create accounts, manage permissions, and monitor user activity.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create User
        </button>
      </div>

      {createdCreds && (
        <div className="p-4 rounded-xl bg-[#D1FAE5] border border-emerald-300 flex items-center justify-between text-xs text-[#064E3B]">
          <div>
            <span className="font-bold">User created!</span> Credentials (shown once):{' '}
            <code className="font-mono font-semibold">{createdCreds}</code>
          </div>
          <button
            onClick={() => {
              onCopy(createdCreds);
              setCreatedCreds(null);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-white font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Copy
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F0FDF4] border-b border-[#E2E8F0] text-[#475569] uppercase">
              <th className="p-3">Name</th>
              <th className="p-3">Email / Phone</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Last Login</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-[#F0FDF4]/40">
                <td className="p-3 font-semibold text-[#0F172A]">{u.name}</td>
                <td className="p-3">
                  <div>{u.email}</div>
                  <div className="text-[11px] text-[#475569]">{u.phone}</div>
                </td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#064E3B] font-bold">
                    {u.role}
                  </span>
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      u.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="p-3 text-[#475569]">{u.lastLogin}</td>
                <td className="p-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setViewUser(u)}
                      className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] hover:bg-[#F0FDF4] text-[#0F172A] font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Activity
                    </button>
                    <button
                      onClick={() => onToggleStatus(u.id)}
                      className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] hover:bg-slate-50 text-[#475569] font-medium cursor-pointer"
                    >
                      {u.status === 'Active' ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => onDeleteUser(u.id)}
                      className="p-1.5 rounded-lg border border-red-200 text-[#EF4444] hover:bg-red-50 cursor-pointer"
                      title="Delete user"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-[#E2E8F0] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0F172A]">Create New User</h3>
              <button onClick={() => setCreateOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
              />
              <input
                required
                type="email"
                placeholder="Email (@crafttech.in)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
              />
              <input
                required
                placeholder="Phone (+91 ...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0]"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <div className="flex gap-2">
                <input
                  required
                  value={tempPass}
                  onChange={(e) => setTempPass(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#E2E8F0]"
                />
                <button
                  type="button"
                  onClick={generatePassword}
                  className="px-3 py-2 rounded-xl bg-[#D1FAE5] text-[#064E3B] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" /> Generate
                </button>
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
                <div className="font-bold text-[#0F172A]">Permissions</div>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={canDownload} onChange={(e) => setCanDownload(e.target.checked)} />
                  Can Download
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={canShare} onChange={(e) => setCanShare(e.target.checked)} />
                  Can Share
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={canRefresh} onChange={(e) => setCanRefresh(e.target.checked)} />
                  Can Refresh
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white font-semibold cursor-pointer"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* View User Activity Modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-[#E2E8F0] w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#0F172A]">{viewUser.name} — Activity Timeline</h3>
                <p className="text-xs text-[#475569]">{viewUser.email}</p>
              </div>
              <button onClick={() => setViewUser(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-72 overflow-y-auto text-xs">
              {activity
                .filter((a) => a.user === viewUser.name)
                .map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-[#F0FDF4] border border-emerald-100">
                    <div className="font-semibold text-[#0F172A]">
                      {a.action}: {a.item}
                    </div>
                    <div className="text-[#475569] mt-0.5">
                      {a.time} • {a.ip} • {a.device}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

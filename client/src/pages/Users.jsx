import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';

const Users = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAllUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (walletAddress) => {
    try {
      await userAPI.updateUserRole(walletAddress, newRole);
      setMessage({ type: 'success', text: 'Role updated successfully' });
      setEditingUser(null);
      setNewRole('');
      await fetchUsers();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || 'Failed to update role' 
      });
    }
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      GovernmentAuthority: 'bg-purple-100 text-purple-800',
      Contractor: 'bg-blue-100 text-blue-800',
      Auditor: 'bg-green-100 text-green-800',
      Citizen: 'bg-gray-100 text-gray-800',
    };
    return colors[role] || colors.Citizen;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
        <p className="text-gray-600">Manage user roles and permissions</p>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-xl ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Wallet Address</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Name</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Organization</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Role</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Joined</th>
                {currentUser?.role === 'GovernmentAuthority' && (
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.walletAddress} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm text-gray-900">
                      {user.walletAddress.slice(0, 10)}...{user.walletAddress.slice(-8)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {user.name || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {user.organization || '-'}
                  </td>
                  <td className="px-6 py-4">
                    {editingUser === user.walletAddress ? (
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="">Select role</option>
                        <option value="GovernmentAuthority">Government Authority</option>
                        <option value="Contractor">Contractor</option>
                        <option value="Auditor">Auditor</option>
                        <option value="Citizen">Citizen</option>
                      </select>
                    ) : (
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  {currentUser?.role === 'GovernmentAuthority' && (
                    <td className="px-6 py-4">
                      {editingUser === user.walletAddress ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRoleUpdate(user.walletAddress)}
                            disabled={!newRole}
                            className="px-3 py-1 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingUser(null);
                              setNewRole('');
                            }}
                            className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingUser(user.walletAddress);
                            setNewRole(user.role);
                          }}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                        >
                          Edit Role
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 bg-blue-50 rounded-xl p-6">
        <h3 className="font-bold text-gray-900 mb-2">Role Permissions</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li><strong>Government Authority:</strong> Can create contracts, approve milestones, and manage user roles</li>
          <li><strong>Contractor:</strong> Can submit milestone completions for assigned contracts</li>
          <li><strong>Auditor:</strong> Can view all contracts and user data for compliance monitoring</li>
          <li><strong>Citizen:</strong> Can view public contract information</li>
        </ul>
      </div>
    </div>
  );
};

export default Users;

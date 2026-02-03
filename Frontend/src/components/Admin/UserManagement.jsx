import React from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addUser, updateUser, deleteUser, fetchUsers } from '../../redux/slices/adminSlice';

const UserManagement = () => {
const dispatch = useDispatch();
const navigate = useNavigate();

const { user } = useSelector((state) => state.auth);
const {users, loading, error} = useSelector((state) => state.admin);

React.useEffect(() => {
  if ( user && user.role !== 'admin' ) {
    navigate('/');
  } else {
    // Fetch users when component mounts
    dispatch(fetchUsers());
  }
}, [user, navigate, dispatch]);

  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',  // default role
  });

 const handleChange = (e) => {
    setFormData({
        ...formData,
        [e.target.name] : e.target.value,
    });
 }

 const handleSSubmit = (e) => {
    e.preventDefault();
    dispatch (addUser(formData));
    // Reset form after submission
    setFormData({
        name: '',
        email: '',
        password: '',
        role: 'customer',
    });
 }

const handleRoleChange = (userId, newRole) => {
    // Find the user to get their name and email
    const userToUpdate = users.find(u => (u._id?.toString() || u.id) === userId.toString());
    if (userToUpdate) {
        dispatch(updateUser({ 
            id: userToUpdate._id || userToUpdate.id, 
            name: userToUpdate.name, 
            email: userToUpdate.email, 
            role: newRole 
        }));
    }
}

const handleDdelete = (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
        return;
    }
    // Delete user with the correct id
    dispatch(deleteUser(userId));
}


  return (
    <div className='max-w-7xl mx-auto p-6'>
    <h2 className='text-2xl font-bold mb-6'>User Management</h2>
    { loading && <p>Loading...</p> }
    { error && <p className='text-red-500'>Error: {error}</p> }
    {/* Form for adding new user */}
    <div className='p-6 mb-6 bg-white shadow rounded-lg'>
      <h3 className='text-lg font-bold mb-4'>Add New User</h3>
      <form onSubmit={handleSSubmit}>
        <div className='mb-4'>
          <label className='block text-gray-700'>Name</label>
          <input 
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
         <div className='mb-4'>
          <label className='block text-gray-700'>Email</label>
          <input 
            type="text"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
         <div className='mb-4'>
          <label className='block text-gray-700'>Password</label>
          <input 
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
         <div className='mb-4'>
          <label className='block text-gray-700'>Role</label>
            <select 
            name='role' 
            value={formData.role} 
            onChange={handleChange} 
            className="w-full p-2 border rounded">
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
            </select>
        </div>
        <button 
          type="submit" 
          className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600'
        >
          Add User
        </button>
      </form>
    </div>
    {/* List of users */}
    <div className='overflow-x-auto shadow-md sm:rounded-lg'>
      <table className='min-w-full text-left text-gray-500'>
        <thead className='bg-gray-100 text-xs uppercase text-gray-700'>
          <tr>
            <th className='px-4 py-3 '>Name</th>
            <th className='px-4 py-3 '>Email</th>
            <th className='px-4 py-3 '>Role</th>
            <th className='px-4 py-3 '>Actions</th>
            </tr>
        </thead>
        <tbody>
            {users.map((user) => (
                <tr key={user._id || user.id} className='border-b hover:bg-gray-50'>
                    <td className='p-4 font-medium text-gray-900 whitespace-nowrap'>
                        {user.name}
                        </td>
                    <td className='p-4'>
                        {user.email}
                        </td>
                    <td className='p-4'>
                        <select 
                        value={user.role}
                        onChange={(e) => handleRoleChange(user._id || user.id, e.target.value)}
                        className='p-2 border rounded'
                        >
                            <option value="customer">Customer</option>
                            <option value="admin">Admin</option>
                        </select>
                        </td>
                    <td className='p-4'>
                        <button 
                        onClick={() => handleDdelete(user._id || user.id)}
                        className='bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600'
                        >
                            Delete
                            </button>
                        </td>

                </tr>
            ))}
        </tbody>
      </table>
    </div>
  </div>
  )
}

export default UserManagement
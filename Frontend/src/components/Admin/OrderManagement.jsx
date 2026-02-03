import React from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAdminOrders, updateOrderStatus } from '../../redux/slices/adminOrderSlice';

const OrderManagement = () => {
const dispatch = useDispatch();
const navigate = useNavigate();

const { user } = useSelector((state) => state.auth);
const {orders, loading, error} = useSelector((state) => state.adminOrders);

React.useEffect(() => {
    if ( user && user.role !== 'admin' ) {
    navigate('/');
    } else {
    // Fetch orders when component mounts
    dispatch(fetchAdminOrders());
    }
}, [user, navigate, dispatch]);


    const handleStatusChange = (orderId, status) => {
        // Logic to update order status
        dispatch(updateOrderStatus({ id: orderId, status }));
    }

    if (loading) {
    return <p>Loading orders...</p>;
    }
    if (error) {
    return <p className="text-red-500">Error: {error}</p>;
    }


  return (
    <div className='max-w-7xl mx-auto p-6'>
      <h2 className='text-2xl font-bold mb-6'>Order Management</h2>  
        <div className='overflow-x-auto shadow-md sm:rounded-lg'>
        <table className='w-full text-left text-gray-500'>
            <thead className='bg-gray-100 text-gray-700 text-xs uppercase'>
                
                <tr>
                    <th className='px-4 py-3'>Order ID</th>
                    <th className='px-4 py-3'>User</th>
                    <th className='px-4 py-3'>Total Amount</th>
                    <th className='px-4 py-3'>Status</th>
                    <th className='px-4 py-3'>Actions</th>
                </tr>
            </thead>
            <tbody>
                {orders.length > 0 ? (
                    orders.map((order) => 
                    <tr key={order.id}
                    className='border-b hover:bg-gray-50 cursor-pointer'>
                        <td className='py-4 px-4 font-medium text-gray-900 whitespace-nowrap'>
                            {order.id}</td>
                        <td className='p-4-4'>{order.user.name}</td>
                        <td className='p-4'>${order.totalAmount}</td>
                        <td className='p-4'>
                            <select
                                value={order.status}
                                onChange={(e) => 
                                handleStatusChange(order.id, e.target.value)}  
                                className='bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2 block'>
                                <option value="Pending">Pending</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                            </td>
                            <td className='p-4'>


                            <button 
                            onClick={() => handleStatusChange(order.id, "Delivered")}
                            className="text-white bg-blue-500 py-2 px-4 rounded hover:bg-blue-600">
                            Mark as Delivered
                            </button>
                        </td>
                    </tr>
                )) : (
                    <tr>
                        <td colSpan="5" className="p-4 text-center text-gray-500">No orders available</td>
                    </tr>
                )}

            </tbody>
            </table>
            
        </div>
    </div>
  )
}

export default OrderManagement
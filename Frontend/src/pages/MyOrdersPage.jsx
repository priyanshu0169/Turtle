import { React,  useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUserOrders } from '../redux/slices/orderSlice';

const MyOrdersPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { orders, loading, error } = useSelector(state => state.orders);

useEffect(() => {
    // Fetch user's orders when component mounts
    dispatch(fetchUserOrders());
}, [dispatch]);


const handleRowClick = (orderId) => {
    // Navigate to order details page
    navigate(`/order/${orderId}`);
};
if (loading) {
    return <div className="text-center p-6">Loading your orders...</div>;
}
if (error) {
    return <div className="text-center p-6 text-red-500">Error: {error}</div>;
}


  return (
  <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">My Orders</h2>
        <div className="relative shadow-md sm:rounded-lg overflow-hidden">
            <table className="min-w-full text-left text-gray-500">
                <thead className="text-gray-700 uppercase bg-gray-100 text-xs">
                    <tr>
                        <th scope="col" className="px-6 py-3">Image</th>
                        <th scope="col" className="px-6 py-3">Order ID</th>
                        <th scope="col" className="px-6 py-3">Created</th>    
                        <th scope="col" className="px-6 py-3">Shipping Address</th>
                        <th scope="col" className="px-6 py-3">Items</th>
                        <th scope="col" className="px-6 py-3">Price</th>
                        <th scope="col" className="px-6 py-3">Status</th>
                    </tr>
                </thead>
                <tbody>
                    { orders.length > 0 ? (
                        orders.map ((order) => (
                            <tr 
                            key={order.id} 
                            onClick={() => handleRowClick(order.id)}
                            className="border-b hover:border-gray-50 cursor-pointer">
                                <td className="py-2 sm:py-4 sm:px-4">
                                    <img 
                                    src={order.orderItems[0].image} alt={order.orderItems[0].name} className="w-10 h-10 object-cover rounded-lg sm:h-12" />
                                </td>
                                <td className="px-2 py-2 sm:py-4 sm:px-4 font-medium text-gray-900 whitespace-nowrap">
                                    #{order.id}
                                    </td>
                                    <td className="px-2 py-2 sm:py-4 sm:px-4">
                                        {new Date(order.createdAt).toLocaleDateString()}{""}
                                        {new Date(order.createdAt).toLocaleTimeString()}
                                    </td>
                                    <td className="px-2 py-2 sm:py-4 sm:px-4">
                                        {order.shippingAddress 
                                        ? `${order.shippingAddress.city}, ${order.shippingAddress.country}`
                                        : "No address provided"}
                                    </td>
                                    <td className="px-2 py-2 sm:py-4 sm:px-4">
                                        {order.orderItems.length} {order.orderItems.length > 1 ? "items" : "item"}
                                    </td>
                                    <td className="px-2 py-2 sm:py-4 sm:px-4">
                                        ${order.totalPrice.toFixed(2)}
                                    </td>
                                    <td className="px-2 py-2 sm:py-4 sm:px-4">
                                        <span className={`inline-block px-2 py-1 rounded ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {order.isPaid ? 'Paid' : 'Pending'}
                                        </span>
                                    </td>
                                </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={7} className="text-center py-4 px-4 text-gray-500">No orders found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
           </div>
    </div>
    );
};

export default MyOrdersPage;
import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderDetails } from '../redux/slices/orderSlice';

const OrderDetailsPage = () => {
    const { id } = useParams(); 
    const dispatch = useDispatch();
    const { orderDetails, loading, error } = useSelector(state => state.orders);

    useEffect(() => {
        // Fetch order details when component mounts
        dispatch(fetchOrderDetails(id));
    }, [dispatch, id]);

    if (loading) return <div>Loading...</div>;
    if (error) return <div className='text-red-500'>Error: {error}</div>;

    return (
    <div className='max-w-7xl mx-auto p-4 sm:p-6' >
      <h2 className='text-2xl md:text-3xl font-bold mb-6'>Order Details</h2>
      {orderDetails && (
        <>
          <div className='p-4 sm:p-6 rounded-lg border'>
            {/* Order Info: left content + right badges on sm+ */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between mb-4'>
              <div>
                <h3 className='text-lg md:text-lg font-semibold mb-2'>Order ID: {orderDetails._id}</h3>
                <p className='text-gray-600'>Order Date: {new Date(orderDetails.createdAt).toLocaleDateString()}</p>
              </div>
              <div className='flex flex-col sm:flex-row sm:space-x-3 mt-4 sm:mt-0'>
                <span
                  className={`${orderDetails.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} px-3 py-1 rounded-full text-sm font-medium mb-2 sm:mb-0`}
                >
                  {orderDetails.isPaid ? 'Approved' : 'Pending'}
                </span>
                <span
                  className={`${orderDetails.isDelivered ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'} px-3 py-1 rounded-full text-sm font-medium`}
                >
                  {orderDetails.isDelivered ? 'Delivered' : 'Pending Delivery'}
                </span>
              </div>
            </div>
            {/* Customer, Payment & Shipping Info */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-8 mb-8'>
              <div>
               <h4 className='text-lg font-semibold mb-2'>Payment Info</h4>
               <p>Payment Method: {orderDetails.paymentMethod} </p>
               <p>Status: {orderDetails.isPaid ? 'Paid' : 'Unpaid'}</p>
              </div>
              <div>
                 <h4 className='text-lg font-semibold mb-2'>Shipping Info</h4>
                    <p>Shipping Method: {orderDetails.shippingMethod}</p>
                    <p>Address:{" "} 
                    {`${orderDetails.shippingAddress.city}, ${orderDetails.shippingAddress.country}`}
                    </p>
                <p className='text-gray-700'>{orderDetails.shippingAddress.address}, {orderDetails.shippingAddress.city}</p>
                
              </div>
            </div>
            {/* Product List */}
            <div className='overflow-x-auto'>
                <h4 className='text-lg font-semibold mb-4'>Products</h4>
              <table className='min-w-full text-gray-600 mb-4'>
                <thead className='bg-gray-100'>
                    <tr>
                        <th className='py-2 px-4'>Name</th>
                        <th className='py-2 px-4'>Unit Price</th>
                        <th className='py-2 px-4'>Quantity</th>
                        <th className='py-2 px-4'>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {orderDetails.orderItems.map((item) => (
                        <tr key={item.productId} className='border-b'>
                            <td className='py-2 px-4 flex items-center'>
                                <img 
                                src={item.image} 
                                alt={item.name} 
                                className='w-12 h-12 object-cover rounded-lg mr-4'
                                />
                                <Link 
                                to={`/product/${item.productId}`}
                                className='text-blue-500 hover:underline'
                                >
                                {item.name}
                                </Link>
                                
                            </td>
                            <td className='py-2 px-4'>${item.price.toFixed(2)}</td>
                            <td className='py-2 px-4'>{item.quantity}</td>
                            <td className='py-2 px-4'>${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}


                </tbody>
              </table>
            </div>
            {/* Back to orders link */}
            <Link to="/my-orders" className='text-blue-500 hover:underline'>
                &larr; Back to My Orders
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default OrderDetailsPage
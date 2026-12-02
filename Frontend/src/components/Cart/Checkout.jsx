import React from 'react'
import PayPalButton from './PayPalButton';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { createCheckout } from '../../redux/slices/checkoutSlice';
import { toast } from 'sonner';

const Checkout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { cart, loading, error } = useSelector((state) => state.cart);
    const { user } = useSelector((state) => state.auth);

    const [checkoutId, setCheckoutId] = React.useState(null);
    const [isCreatingCheckout, setIsCreatingCheckout] = React.useState(false);
    const [shippingAddress, setShippingAddress] = React.useState({
        firstName: "",
        lastName: "",
        address: "",
        city: "",
        postalCode: "",
        country: "",
        phone: "",
    });

  // Ensure cart is loaded before proceeding
    React.useEffect(() => {
        if (!cart || !cart.products || cart.products.length === 0) {
            navigate('/');
        }
    }, [cart, navigate]);


    const handleCreateCheckout = async(e) => {
        e.preventDefault();
        
        if (!cart || cart.products.length === 0) {
            toast.error("Your cart is empty");
            return;
        }

        setIsCreatingCheckout(true);

        try {
            const checkoutData = {
                checkoutItems: cart.products,
                shippingAddress,
                paymentMethod: "PayPal",
                totalPrice: cart.totalPrice,
            };
            
            console.log("Creating checkout with data:", checkoutData);
            
            const res = await dispatch(createCheckout({ checkoutdata: checkoutData }));
            
            console.log("Checkout response:", res);
            
          if (createCheckout.fulfilled.match(res)) {
            setCheckoutId(res.payload._id);
            toast.success("Checkout session created! Please complete payment.");
          } else {
            toast.error(res.payload?.message || "Failed to create checkout");
          }

        } catch (error) {
            console.error("Error in handleCreateCheckout:", error);
            toast.error("An error occurred while creating checkout");
        } finally {
            setIsCreatingCheckout(false);
        }
    };

    const handlePaymentSuccess = async (details) => {
       try {
        console.log("Payment successful:", details);
        toast.success("Payment completed successfully!");
        
        const response = await axios.put(
            `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/pay`,
            { 
                paymentStatus: "paid", 
                paymentDetails: {
                    id: details.id,
                    status: details.status,
                    payer: details.payer,
                    purchase_units: details.purchase_units
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('userToken')}`,
                },
            }
        );
        
        console.log("Payment update response:", response.data);
        
        await handleFinalizeCheckout(checkoutId);
         } catch (error) {
            console.error("Payment error:", error);
            toast.error("Payment processing failed. Please contact support.");
            }
    };

    const handleFinalizeCheckout = async (checkoutId) => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/finalize`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('userToken')}`,
                    },
                }
            );
            
            console.log("Finalize response:", response.data);
            toast.success("Order placed successfully!");
            navigate('/order-confirmation');
        } catch (error) {
            console.error('Error finalizing checkout:', error);
            toast.error("Failed to finalize order");
        }
    };

    if (loading) {
        return <div className="max-w-7xl mx-auto py-10 px-6 text-center">Loading...</div>;
    }
    if (error) {
        return <div className="max-w-7xl mx-auto py-10 px-6 text-center text-red-500">Error: {error}</div>;
    }
    if (!cart || !cart.products || cart.products.length === 0) {
        return <div className="max-w-7xl mx-auto py-10 px-6 text-center">Your cart is empty.</div>;
    }


  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6 tracking-tighter'>
        {/* Left Section - Checkout Form */}
        <div className='bg-white rounded-lg p-6'>
            <h2 className='text-2xl uppercase mb-6'>Checkout</h2>
            <form onSubmit={handleCreateCheckout}>
                <h3 className='text-lg mb-4'>Contact Details</h3>
                <div className='mb-4'>
                <label className='block text-gray-700'>Email</label>
                <input
                type="email"
                value={user?.email || ''}
                className='w-full p-2 border rounded'
                disabled
                />
                </div>
                <h3 className='text-lg mb-4'>Delivery</h3>
                <div className='mb-4 grid grid-cols-2 gap-4'>
                    <div>
                        <label className='block text-gray-700'>First Name</label>
                        <input
                        type="text"
                        value={shippingAddress.firstName}
                        onChange={(e) => 
                            setShippingAddress({
                            ...shippingAddress, 
                            firstName: e.target.value})
                        }
                        className='w-full p-2 border rounded'
                        required
                        />
                    </div>
                    <div>
                        <label className='block text-gray-700'>Last Name</label>
                        <input
                        type="text"
                        value={shippingAddress.lastName}
                        onChange={(e) => 
                            setShippingAddress({
                            ...shippingAddress, 
                            lastName: e.target.value})
                        }
                        className='w-full p-2 border rounded'
                        required
                        />
                    </div>
                    
                </div>
                <div className='mb-4'>
                    <label className='block text-gray-700'>Address</label>
                    <input
                    type="text"
                    value={shippingAddress.address}
                    onChange={(e) => 
                        setShippingAddress({
                        ...shippingAddress, 
                        address: e.target.value})
                    }
                    className='w-full p-2 border rounded'
                    required
                    />
                </div>
                
                <div className='mb-4 grid grid-cols-2 gap-4'>
                    <div>
                        <label className='block text-gray-700'>City</label>
                        <input
                        type="text"
                        value={shippingAddress.city}
                        onChange={(e) => 
                            setShippingAddress({
                            ...shippingAddress, 
                            city: e.target.value})
                        }
                        className='w-full p-2 border rounded'
                        required
                        />
                    </div>
                    <div>
                        <label className='block text-gray-700'>Postal Code</label>
                        <input
                        type="text"
                        value={shippingAddress.postalCode}  
                        onChange={(e) =>
                            setShippingAddress({
                            ...shippingAddress,
                            postalCode: e.target.value})
                        }
                        className='w-full p-2 border rounded'
                        required
                        />
                    </div>
                </div>
                <div className='mb-4'>
                    <label className='block text-gray-700'>Country</label>
                    <input
                    type="text"
                    value={shippingAddress.country}
                    onChange={(e) =>
                        setShippingAddress({
                        ...shippingAddress,
                        country: e.target.value})
                    }
                    className='w-full p-2 border rounded'
                    required
                    />
                </div>
                <div className='mb-6'>
                    <label className='block text-gray-700'>Phone Number</label>
                    <input
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) =>
                        setShippingAddress({
                        ...shippingAddress,
                        phone: e.target.value})
                    }
                    className='w-full p-2 border rounded'
                    required
                    />
                </div>
                <div className='mt-6'>
                    {!checkoutId ? (
                    <button 
                    type="submit"
                    disabled={isCreatingCheckout}
                    className='w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'>
                        {isCreatingCheckout ? "Creating..." : "Proceed to Payment"}
                    </button>
                    ) : (
                     <div>
                        <h3 className='text-lg mb-4'>Pay with PayPal</h3>
                        <p className='text-sm text-gray-600 mb-4'>
                            Amount to pay: ${Number(cart.totalPrice).toFixed(2)}
                        </p>
                        <div onClick={(e) => e.stopPropagation()}>
                        <PayPalButton 
                        amount={Number(cart.totalPrice)}  
                        onSuccess={handlePaymentSuccess}
                        onError={(err) => {
                            console.error("PayPal error:", err);
                            toast.error("Payment failed. Please try again.");
                        }}
                        />
                        </div>
                     </div>
                    )}
                </div>
            </form>
        </div>
        
        {/* Right Section - Order Summary */}
        <div className='bg-gray-50 rounded-lg p-6'>
            <h3 className='text-lg mb-4'>Order Summary</h3>
            <div className='border-t py-4 mb-4'>
                {cart.products.map((product, index) => (
                    <div key={index} className='flex items-start justify-between py-2 border-b'>
                        <div className='flex items-start'>
                            <img
                                src={product.image}
                                alt={product.name}
                                className='w-20 h-24 object-cover mr-4'
                            />
                            <div>
                                <h3 className='text-md'>{product.name}</h3>
                                <p className='text-gray-500'>Size: {product.size}</p>
                                <p className='text-gray-500'>Color: {product.color}</p>
                                <p className='text-gray-500'>Qty: {product.quantity}</p>
                            </div>
                        </div>
                        <p className='text-xl'>${(product.price * product.quantity).toFixed(2)}</p>
                    </div>
                ))}
            </div>
            <div className='flex justify-between items-center text-lg mb-4'>
                <span>Subtotal:</span>
                <span>${Number(cart.totalPrice).toFixed(2)}</span>
            </div>
            <div className='flex justify-between items-center text-lg mb-4'>
                <span>Shipping:</span>
                <span>Free</span>
            </div>
            <div className='flex justify-between items-center text-xl font-bold border-t pt-4'>
                <span>Total:</span>
                <span>${Number(cart.totalPrice).toFixed(2)}</span>
            </div>
        </div>
    </div>
  )
}

export default Checkout


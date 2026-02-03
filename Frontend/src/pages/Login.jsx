import {useState, useEffect} from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom';
import login from "../assets/login.webp";
import {loginUser} from '../redux/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { mergeCart } from '../redux/slices/cartSlice';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { user, guestId, loading } = useSelector((state) => state.auth);
    const { cart } = useSelector((state) => state.cart);

    // Get redirect parameter and check if its checkout or something else
    const redirect = new URLSearchParams(location.search).get('redirect') || "/";
    const isCheckoutRedirect = redirect.includes('checkout');

    // If user is logged in, handle cart merge and redirect
    useEffect(() => {
        if (user) {
            if (cart?.products?.length > 0 && guestId) {
                dispatch(mergeCart({ guestId, userId: user._id })).then(() => {
                    // After merging the cart, redirect based on the redirect parameter
                    if (isCheckoutRedirect) {
                        navigate('/checkout');
                    } else {
                        navigate(redirect);
                    }
                });
            } else {
                // No cart to merge, just redirect
                if (isCheckoutRedirect) {
                    navigate('/checkout');
                } else {
                    navigate(redirect);
                }
            }
        }
    }, [user, dispatch, guestId, cart, navigate, isCheckoutRedirect, redirect]);
  
    const handleSubmit = async (e) => {
        e.preventDefault();
        await dispatch(loginUser({ userData: { email, password } }));
    };
  
  return (
    <div className="flex">
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 md:p-12">
      <form 
      onSubmit={handleSubmit}
      className="w-full max-w-md bg-white p-8 rounded-lg shadow-sm">
        <div className="flex justify-center mb-6">
            <h2 className="text-xl font-medium">Turtle</h2>
        </div>
        <h2 className="text-2xl font-bold mb-6 text-center">Hey there! 👋</h2>
        <p className="text-center mb-6">
            Enter your email and password to login to your account.
        </p>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2"> Email Address</label>
            <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}  
            className='w-full p-2 border rounded'
            placeholder='Enter your email'
            />
        </div>  
        <div className="mb-4">
          <label className="block  text-sm font-medium mb-2">Password</label>
            <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}  
            className='w-full p-2 border rounded'
            placeholder='Enter your password'
            />
        </div>  
        <button
        type="submit"
        className="w-full bg-black text-white py-2 px-4 rounded hover:bg-gray-800 transition-colors"
        >
        {loading ? "Signing In..." : "Sign In"}
        </button>
        <p className="text-center mt-4 text-sm">
            Don't have an account? 
            <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} 
            className="text-blue-500 hover:underline ml-1">
                Sign Up
            </Link>
        </p>
        </form> 
        </div>
        <div className="hidden md:block w-1/2 bg-gray-800">
        <div className="h-full flex flex-col items-center justify-center">
            <img 
            src={login} 
            alt="Login Illustration" 
            className="w-full h-[750px] object-cover"
            />
        </div>
        </div>
    </div>
  )
    
  
}

export default Login
import React from 'react'
import { useDispatch } from 'react-redux';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { updateCartItemQuantity, removeFromCart } from '../../redux/slices/cartSlice';
  
const CartContents = ({cart, userId, guestId}) => {
  const dispatch = useDispatch();

  // Handle adding or subtracting quantity
  const handleAddToCart = (productId, delta, quantity, size, color) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1) {
      dispatch(
      updateCartItemQuantity({
      userId, 
      guestId, 
      productId, 
      quantity:newQuantity,
      size,
      color
      })
      );
    } 
   };

   const handleRemoveFromCart = (productId, size, color) => {
    dispatch(removeFromCart({userId, guestId, productId, size, color}));
   };



  return (
    <div>
    {cart.products.map((product, index) => (
      <div 
      key={index} 
      className="flex items-start justify-between border-b py-4"
      >
        <div className='flex items-start'>
          <img 
          src={product.image}
          alt={product.name}
          className='w-16 h-20 object-cover rounded mr-4 sm:w-20 sm:h-24'
          />
          <div>
            <h3>{product.name}</h3>
            <p className='text-gray-500 text-sm'>
              size: {product.size} | color: {product.color}
            </p>
            <div className='flex items-center mt-2'>
              <button
              onClick={() =>
                handleAddToCart(
                  product.productId,
                  -1,
                  product.quantity,
                  product.size,
                  product.color
                )
              }
              className='border rounded px-2 py-1 text-xl font-medium'>
                -
              </button>
              <span className='mx-4'>{product.quantity}</span>
              <button
               onClick={() =>
                handleAddToCart(
                  product.productId,
                  1,
                  product.quantity,
                  product.size,
                  product.color
                )
              }
              className='border rounded px-2 py-1 text-xl font-medium'>
                +
              </button>
            </div>
          </div>
        </div>
        <div>
          <p className='font-medium'>${product.price.toLocaleString()}</p>
          <button onClick={() => handleRemoveFromCart(product.productId, product.size, product.color)}>
            <RiDeleteBin6Line className='text-red-600 h-6 w-6 mt-2' />
          </button>
        </div>
      </div>
    ))}
    </div>
  )
}

export default CartContents
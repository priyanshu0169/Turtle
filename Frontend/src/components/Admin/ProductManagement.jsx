import React from 'react'
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminProducts, deleteProduct } from '../../redux/slices/adminProductSlice';


const ProductManagement = () => {
const dispatch = useDispatch();
const { products, loading, error } = useSelector(
    (state) => state.adminProducts
);

useEffect(() => {
    dispatch(fetchAdminProducts());
}, [dispatch]);


const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
        dispatch(deleteProduct(id));
    }
};

if (loading) {
    return <p className="text-center p-6">Loading products...</p>;
}
if (error) {
    return <p className="text-center p-6 text-red-500">Error: {error}</p>;
}

return (
    <div className='max-w-7xl mx-auto p-6'>
    <h2 className='text-2xl font-bold mb-6'>Product Management</h2>
    {/* Table for displaying products */}
    <div className='overflow-x-auto shadow-md sm:rounded-lg'>
        <table className='w-full text-left text-gray-500'>
            <thead className='bg-gray-100 text-gray-700 text-xs uppercase'>
                <tr>
                    <th className='px-4 py-3'>Name</th>
                    <th className='px-4 py-3'>Price</th>
                    <th className='px-4 py-3'>SKU</th>
                    <th className='px-4 py-3'>Actions</th>
                   </tr>
                   </thead>   
                     <tbody>
                        {products && products.length > 0 ? (
                            products.map((product) => 
                            <tr key={product._id || product.id} 
                            className='border-b hover:bg-gray-50 cursor-pointer'>
                                <td className='p-4 font-medium text-gray-900 whitespace-nowrap'>
                                    {product.name}</td>
                                <td className='p-4'>${product.price}</td>
                                <td className='p-4'>{product.sku}</td>
                                <td className='p-4'>
                                    <Link to = {`/admin/products/${product._id || product.id}/edit`}
                                    className = "text-white bg-yellow-500 py-1 px-2 rounded mr-2 hover:bg-yellow-600">
                                    Edit
                                    </Link>
                                    <button onClick={() => handleDelete(product._id || product.id)}
                                    className="text-white bg-red-500 py-1 px-2 rounded hover:bg-red-600">
                                    Delete
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="4" className="px-4 py-3 text-center text-gray-500">No products available</td>
                            </tr>
                       )} 
            </tbody>
            </table>
    </div>
    </div>
  )
}

export default ProductManagement
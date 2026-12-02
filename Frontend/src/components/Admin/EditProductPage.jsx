import React from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchAdminProducts, updateProduct } from '../../redux/slices/adminProductSlice';
import axios from 'axios';
import { useEffect, useState } from 'react';


const EditProductPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {id}= useParams();
    const { products, loading, error } = useSelector(
        (state) => state.adminProducts
    )

    const [productData, setProductData] = React.useState({
        name: '',
        description: '',
        price: '',
        countInStock: '',
        sku: '',
        category: '',
        brand: '',
        sizes: [],
        colors: [],
        collections: '',
        material: '',
        gender: '',
        images: [],
    });

const [ uploading, setUploading ] = useState(false);

useEffect(() => {
    // Fetch products if not already loaded
    if (!products || products.length === 0) {
        dispatch(fetchAdminProducts());
    }
}, [dispatch, products]);

useEffect(() => {
    // Find the product from the products array
    if (products && products.length > 0 && id) {
        const product = products.find(p => (p._id || p.id) === id);
        
        if (product) {
            setProductData({
                name: product.name || '',
                description: product.description || '',
                price: product.price || '',
                countInStock: product.countInStock || '',
                sku: product.sku || '',
                category: product.category || '',
                brand: product.brand || '',
                sizes: product.sizes || [],
                colors: product.colors || [],
                collections: product.collections || '',
                material: product.material || '',
                gender: product.gender || '',
                images: product.images || [],
            });
        }
    }
}, [products, id]);

const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData(prevData => ({
        ...prevData,
        [name]: value,
    }));
};

const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);

    try {
        setUploading(true);
        const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/upload`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${localStorage.getItem('userToken')}`,
            },
        }
        );
        setUploading(false);
        setProductData(prevData => ({
            ...prevData,
            images: [...prevData.images, { url: data.imageUrl, altText:"" }],
        }));
    } catch (error) {
        console.error("Error uploading image:", error);
        setUploading(false);
    }
};

const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateProduct({id, productData}));
    navigate('/admin/products');
}

if (loading) {
    return <div className="p-6 text-center">Loading...</div>;
}
if (error) {
    return <div className="p-6 text-center text-red-500">Error: {error}</div>;
}

  return (
    <div className='max-w-5xl mx-auto p-6 shadow-md rounded-md'>
        <h2 className='text-3xl font-bold mb-6'>Edit Product</h2>
        <form onSubmit={handleSubmit}>
        {/* Name */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                Product Name
            </label>
            <input
                type="text"
                name="name"
                value={productData.name}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2'
                required
            />
        </div>
        {/* Description */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                Description
            </label>
            <textarea
                name="description"
                value={productData.description}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2'
                rows={4}
                required
            />
        </div>
        {/* Price */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                Price   
            </label>
            <input
                type="number"
                name="price"
                value={productData.price}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2'
                required
            />
        </div>
        {/* Count in stock */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                Count in Stock
            </label>
            <input
                type="number"
                name="countInStock"
                value={productData.countInStock}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2'
                required
            />
        </div>
        {/* SKU */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                SKU
            </label>
            <input
                type="text"
                name="sku"
                value={productData.sku}
                onChange={handleChange}
                className='w-full border border-gray-300 rounded-md p-2'
                required
            />
        </div>
        {/*Sizes*/}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                Sizes
            </label>
            <input
                type="text"
                name="sizes"
                value={productData.sizes.join(', ')}
                onChange={(e) =>
                    setProductData({
                        ...productData,
                        sizes: e.target.value.split(',').map((size) => size.trim()),
                    })
                }
                className='w-full border border-gray-300 rounded-md p-2'
            />
        </div>
        {/* Colors */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>
                Colors
            </label>
            <input
                type="text"
                name="colors"
                value={productData.colors.join(', ')}
                onChange={(e) =>
                    setProductData({
                        ...productData,
                        colors: e.target.value.split(',').map((color) => color.trim()),
                    })
                }
                className='w-full border border-gray-300 rounded-md p-2'
            />
        </div>
        {/* Image Upload */}
        <div className='mb-6'>
            <label className='block font-semibold mb-2'>Upload Image</label>
            <input
                type="file"
                name="image"
                onChange={handleImageUpload}
            />
            {uploading && <p>Uploading image...</p>}
            <div className='flex gap-4 mt-4'>
                {productData.images.map((image, index) => (
                    <div key={index} >
                    <img
                        src={image.url} 
                        alt={`Product ${index + 1}`} 
                        className='w-20 h-20 object-cover rounded-md shadow-md'
                    />
                    </div>
                ))}
            </div>
        </div>

        {/* Submit Button */}
        <button
            type="submit"
            className='bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700'
        >
            Update Product
        </button>
        </form>
    </div>
  )
}

export default EditProductPage
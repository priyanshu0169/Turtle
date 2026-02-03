import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunk to fetch products by collection and optional filters from an API
export const fetchProductsByCollection = createAsyncThunk("products/fetchByFilters", async ({
collection, 
size,
color,
gender,
minPrice,
maxPrice,
sortBy,
search,
category,
material,
brand,
limit,
}) => {
    const query = new URLSearchParams();
    if (collection) query.append('collection', collection);
    if (size) query.append('size', size);
    if (color) query.append('color', color);
    if (gender) query.append('gender', gender);
    if (minPrice) query.append('minPrice', minPrice);
    if (maxPrice) query.append('maxPrice', maxPrice);
    if (sortBy) query.append('sortBy', sortBy);
    if (search) query.append('search', search);
    if (category) query.append('category', category);
    if (material) query.append('material', material);
    if (brand) query.append('brand', brand);
    if (limit) query.append('limit', limit);

    const response = await axios.get(                                             // API call to fetch products with query parameters
    `${import.meta.env.VITE_BACKEND_URL}/api/products?${query.toString()}`
    );
    return response.data;
}
);


// Asyn thunk to fetch a single product details by ID from an API
export const fetchProductDetails = createAsyncThunk(
"products/fetchProductDetails", 
async (id) => {
    const response = await axios.get(                                   // API call to fetch product details by ID
    `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}` 
    );
    return response.data;
 }
);

// Async thunk to update product
export const updateProduct = createAsyncThunk(
"products/updateProduct",
async ({id, productData}) => {
    const response = await axios.put(                                             // API call to update product by ID   
    `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`,
    productData,
    {
        headers: {
            Authorization: `Bearer ${localStorage.getItem('usertoken')}`,
        }
    }
    );
    return response.data;
}
);


// Async thunk to fetch similar products
export const fetchSimilarProducts = createAsyncThunk(
"products/fetchSimilarProducts",
async ({productId, category}) => {
    const response = await axios.get(
    `${import.meta.env.VITE_BACKEND_URL}/api/products/similar/${productId}`
    );
    return response.data;
}
);

// Setting up product slice to manage product-related state and actions
const productSlice = createSlice({
    name: 'products',
    initialState: {
        products: [],
        selectedProduct: null,
        similarProducts: [],
        loading: false,
        error: null,
        filters: {
            category: "",
            size: "",
            color: "",
            gender: "",
            brand: "",
            material: "",
            minPrice: "",
            maxPrice: "",
            sortBy: "",
            search: "",
            collection: "",
       },
    },
    reducers: {
        setFilters: (state, action) => {
            state.filters = {...state.filters, ...action.payload};
        },
        clearFilters: (state) => {
            state.filters = {
                category: "",
                size: "",
                color: "",  
                gender: "",
                brand: "",
                material: "",
                minPrice: "",
                maxPrice: "",
                sortBy: "",
                search: "",
                collection: "",
            };
        }
    },
    extraReducers: (builder) => {
        // Handling states for fetching products with filters
        builder
        .addCase(fetchProductsByCollection.pending, (state) => {
            state.loading = true;
            state.error = null;
        }
        )
        .addCase(fetchProductsByCollection.fulfilled, (state, action) => {
            state.loading = false;
            state.products = Array.isArray(action.payload) ? action.payload : [];
        })
        .addCase(fetchProductsByCollection.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        })
        // Handling fetching single product details
        .addCase(fetchProductDetails.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchProductDetails.fulfilled, (state, action) => {
            state.loading = false;
            state.selectedProduct = action.payload;
        })
        .addCase(fetchProductDetails.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        })
        // Handling updating a product
        .addCase(updateProduct.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(updateProduct.fulfilled, (state, action) => {
            state.loading = false;
            const updatedProduct = action.payload;
            const index = state.products.findIndex(
            (product) => product.id === updatedProduct.id
        );
            if (index !== -1) {
                state.products[index] = updatedProduct;
            }
        })
        .addCase(updateProduct.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        })
        // Handling fetching similar products
        .addCase(fetchSimilarProducts.pending, (state) => {
            state.loading = true;
            state.error = null;
        }
        )
        .addCase(fetchSimilarProducts.fulfilled, (state, action) => {
            state.loading = false;
            state.similarProducts = action.payload;
        })
        .addCase(fetchSimilarProducts.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        });
},
});

export const {setFilters, clearFilters} = productSlice.actions;
export default productSlice.reducer;
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

// async thunk to fetch admin products
export const fetchAdminProducts = createAsyncThunk('adminProducts/fetchProducts', async (_, {rejectWithValue}) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/admin/products`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('userToken')}`,
            },
        });
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message);
    }
});

// async thunk to create a new product
export const createProduct = createAsyncThunk('adminProducts/createProduct', async (productData, {rejectWithValue}) => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/api/admin/products`, 
            productData, 
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('userToken')}`,
                },
            }
        );
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message);
    }
});

// async thunk to update an existing product
export const updateProduct = createAsyncThunk('adminProducts/updateProduct', async ({id, productData}, {rejectWithValue}) => {
    try {
        const response = await axios.put(
            `${API_BASE_URL}/api/products/${id}`, 
            productData, 
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('userToken')}`,
                },
            }
        );
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message);
    }
});

// async thunk to delete a product
export const deleteProduct = createAsyncThunk('adminProducts/deleteProduct', async (id, {rejectWithValue}) => {
    try {
        await axios.delete(`${API_BASE_URL}/api/products/${id}`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('userToken')}`,
            },
        });
        return id;
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message);
    }
});

const adminProductSlice = createSlice({
    name: 'adminProducts',
    initialState: {
        products: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchAdminProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })  
            .addCase(fetchAdminProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchAdminProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
                state.products = []; // Ensure products is always an array
            })
            .addCase(createProduct.fulfilled, (state, action) => {
                state.loading = false;
                const newProduct = action.payload.product || action.payload;
                state.products.push(newProduct);
                state.error = null;
            })
            .addCase(updateProduct.fulfilled, (state, action) => {
                state.loading = false;
                const updatedProduct = action.payload.product || action.payload;
                const index = state.products.findIndex(
                    product => (product._id?.toString() || product.id) === (updatedProduct._id?.toString() || updatedProduct.id)
                );
                if (index !== -1) {
                    state.products[index] = updatedProduct;
                }
                state.error = null;
            })
            .addCase(deleteProduct.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteProduct.fulfilled, (state, action) => {
                state.loading = false;
                const deletedId = action.payload;
                state.products = state.products.filter(
                    product => (product._id?.toString() || product.id) !== deletedId.toString()
                );
                state.error = null;
            })
            .addCase(deleteProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    },
});

export default adminProductSlice.reducer;

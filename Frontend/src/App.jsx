import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import UserLayout from './components/Layout/UserLayout';
import Home from './pages/Home';
import ProductDetails from './components/Products/ProductDetails';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import CollectionPage from './pages/CollectionPage';
import Checkout from './components/Cart/Checkout';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import MyOrdersPage from './pages/MyOrdersPage';
import AdminLayout from './components/Admin/AdminLayout';
import AdminHomePage from './pages/AdminHomePage';
import UserManagement from './components/Admin/UserManagement';
import ProductManagement from './components/Admin/ProductManagement';
import EditProductPage from './components/Admin/EditProductPage';
import OrderManagement from './components/Admin/OrderManagement';

import {Provider} from 'react-redux';
import store from './redux/store';
import ProtectedRoute from './components/Common/ProtectedRoute';


const App = () => {
  return (
    <Provider store={store}>
    <BrowserRouter>    {/* used for client side routing */}
    <Toaster position="top-right" />  {/* Toaster for notifications */}
      <Routes>
        <Route path="/" element={<UserLayout />}>  {/* Parent route for layout */}
          <Route index element={<Home />} />  {/* Nested index route for Home */}
          <Route path="/product/:id" element={<ProductDetails />} />  {/* Route for ProductDetails */}
          <Route path="/login" element={<Login />} />  {/* Route for Login */}
          <Route path="/register" element={<Register />} />  {/* Route for Register */}
          <Route path="/profile" element={<Profile />} />  {/* Route for Profile */}
          <Route path ="/collections/:collection" element={<CollectionPage />} />  {/* Route for Collection Page */}
          <Route path="/checkout" element={<Checkout />} />  {/* Route for Checkout */}
          <Route path="/order-confirmation" element={<OrderConfirmationPage />} />  {/* Route for Order Confirmation */}
          <Route path="/order/:id" element={<OrderDetailsPage />} />  {/* Route for Order Details */}
          <Route path="/my-orders" element={<MyOrdersPage />} />  {/* Placeholder for My Orders */}
          <Route 
          path="/admin" 
          element={
            <ProtectedRoute role="admin">
          < AdminLayout />
            </ProtectedRoute>
          }  >
           {/* Route for Admin Layout */}
            <Route index element={<AdminHomePage />} />  {/* Nested index route for Admin Layout */}
            <Route path='users' element={<UserManagement/>}/>  {/* Placeholder for User Management */}
            <Route path ='products' element={<ProductManagement />}/>  {/* Placeholder for Product Management */}
            <Route path ="products/:id/edit" element ={<EditProductPage />}/> {/* Placeholder for Edit Product Page */}
            <Route path='orders' element ={<OrderManagement />}/> {/* Placeholder for Order Management */}
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
    </Provider>
  )
}

export default App
import React from "react";
import { TbLinkMinus } from "react-icons/tb";
import { Link } from "react-router-dom";
import {HiOutlineUser, HiOutlineShoppingBag, HiBars3BottomRight } from "react-icons/hi2"
import SearchBar from "./SearchBar";
import CartDrawer from "../Layout/CartDrawer";
import { useSelector } from "react-redux";
import CartContents from "../Cart/CartContents";


const Navbar = () => {

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [navDrawerOpen, setNavDrawerOpen] = React.useState(false);  
  const {cart} = useSelector((state) => state.cart);
  const {user} = useSelector((state) => state.auth);

  const cartItemCount = 
    cart?.products?.reduce((total, product) => total + product.quantity, 0) || 0;

  const toggleCartDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <>
      <nav className="container mx-auto flex items-center justify-between py-4 px-6">
      <div>
        <Link to="/" className="text-2xl font-medium">
          Turtle
        </Link>
      </div>
      {/* Center - Navigation Links */}
      <div className="hidden md:flex space-x-6">
        <Link
          to="/collections/all?gender=Men"
          className="text-gray-700 hover:text-black text-sm font-medium uppercase"
        >
          Men
        </Link>
        <Link
          to="/collections/all?gender=Women"
          className="text-gray-700 hover:text-black text-sm font-medium uppercase"
        >
          Woman
        </Link>
        <Link
          to="/collections/all?category=Top Wear"
          className="text-gray-700 hover:text-black text-sm font-medium uppercase"
        >
          Topwear
        </Link>
        <Link
          to="/collections/all?category=Bottom Wear"
          className="text-gray-700 hover:text-black text-sm font-medium uppercase"
        >
          Bottomwear
        </Link>
      </div>
      {/* Right Icons*/ }
      <div className="flex items-center space-x-4">
        {user && user.role === 'admin' && (
        <Link 
        to="/admin"
        className="block bg-black px-2 rounded text-sm text-white"
        >
          Admin
        </Link>
        )}
        <Link to="/profile" className="hover:text-black">
          <HiOutlineUser className="h-6 w-6 text-gray-700" />
        </Link>
        <button onClick={toggleCartDrawer} className="relative hover:text-black">
          <HiOutlineShoppingBag className="h-6 w-6 text-gray-700" />
          {cartItemCount > 0 && (
          <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
            {cartItemCount}
          </span>
          )}
        </button>
        <SearchBar />
        <Link to="#" className="text-gray-700 hover:text-black text-2xl md:hidden">
          <HiBars3BottomRight />
        </Link>
      </div>
    </nav>
    <CartDrawer drawerOpen={drawerOpen} toggleCartDrawer={toggleCartDrawer} />
    </>
  );
};

export default Navbar;

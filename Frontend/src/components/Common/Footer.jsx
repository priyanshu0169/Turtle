import React from 'react'
import { IoLogoInstagram } from 'react-icons/io5'
import { TbBrandMeta } from 'react-icons/tb'
import { RiTwitterXLine } from 'react-icons/ri'
import { Link } from 'react-router-dom'
const Footer = () => {
  return (
    <footer className="border-t py-12">
      <div className="container mx-auto grid grid-cols-1 gap-8 px-4 lg:px-0 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Newsletter</h3>
          <p className="text-gray-500 mb-4">Learn more about our company and values.</p>
          <p className='font-medium text-gray-600 text-sm mb-6'>Sign Up and get 10% off your first purchase!</p>

          {/* Newsletter signup form can be added here */}
          <form className="flex">
            <input
              type="email"
              placeholder="Enter your email"
              className="p-3 w-full text-sm border-t border-l border-b rounded-l-md focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all"
              required
           />
            <button
              type="submit"
              className="bg-black text-white px-6 py-3 text-sm rounded-r-md hover:bg-gray-800 transition-all">
              Subscribe
            </button>
          </form>
        </div>
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Shop</h3>
          <ul className="space-y-2 text-gray-600">
            <li>
              <Link to="/shop" className="hover:text-gray-500 transition-colors">Mens top Wear</Link>
            </li>
            <li>
              <Link to="/shipping" className="hover:text-gray-500 transition-colors">Womens top Wear</Link>
            </li>
            <li>
              <Link to="/returns" className="hover:text-gray-500 transition-colors">Mens Bottom Wear</Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gray-500 transition-colors">Womens Bottom Wear</Link>
            </li>
          </ul>
        </div>
        { /* Support Links */}
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Support</h3>
          <ul className="space-y-2 text-gray-600">
            <li>
              <Link to="/faq" className="hover:text-gray-500 transition-colors">FAQ</Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gray-500 transition-colors">Contact Us</Link>
            </li>
            <li>
              <Link to="/returns" className="hover:text-gray-500 transition-colors">Features</Link>
            </li>
            <li>
              <Link to="/support" className="hover:text-gray-500 transition-colors">About Us</Link>
            </li>
          </ul>
        </div>
        {/* Follow Us */}
        <div>
          <h3 className="text-lg text-gray-800 mb-4">Follow Us</h3>
          <div className="flex items-center space-x-4 mb-6">
            <a href="/" className="text-2xl font-bold text-gray-800">Turtle</a>
            <a href="https://facebook.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-gray-600 hover:text-gray-300 transition-colors">
            <TbBrandMeta size={24} />
              <i className="fab fa-facebook-f"></i>
            </a>      
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-300 transition-colors">
              <IoLogoInstagram size={24} />
            </a>      
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-300 transition-colors">
              <RiTwitterXLine size={24} />
            </a>            
          </div>
          <p className="text-gray-500 text-sm">&copy; 2024 Turtle. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
export default Footer
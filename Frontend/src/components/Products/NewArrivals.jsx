import React from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { useEffect } from 'react';
import axios from 'axios';

const NewArrivals = () => {
    const scrollRef = useRef(null);
    const [isDragging, setIsDragging] = React.useState(false);
const [startX, setStartX] = React.useState(0);
const [scrollLeft, setScrollLeft] = React.useState(0);
const [canScrollLeft, setCanScrollLeft] = React.useState(false);
const [canScrollRight, setCanScrollRight] = React.useState(true);


const [newArrivals, setNewArrivals] = React.useState([]);

useEffect(() => {
    const fetchNewArrivals = async () => {
        try {
            const response = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}/api/products/new-arrivals`
            );
            setNewArrivals(response.data);
        } catch (error) {
            console.error('Error fetching new arrivals:', error);
        }
    };

    fetchNewArrivals();
}, []);

const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
}

const scroll = (direction) => {
    const scrollAmount = direction === 'left' ? -300 : 300;
    if (scrollRef.current) {
        scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
};
const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) ; //scroll-fast
    scrollRef.current.scrollLeft = scrollLeft - walk;
}   
const handleMouseUpOrLeave = () => {
    setIsDragging(false);
}   


// Update scroll buttons 
const updateScrollButtons = () => {
    const container = scrollRef.current;
    if (container) {
        const leftScroll = container.scrollLeft;
        const rightScrollable = container.scrollWidth > leftScroll + container.clientWidth;
        setCanScrollLeft(leftScroll > 0);
        setCanScrollRight(rightScrollable);
    }
};

useEffect(() => {
    const container = scrollRef.current;
    if (container) {
        container.addEventListener('scroll', updateScrollButtons);
        // initialize button states
        updateScrollButtons();
        return () => container.removeEventListener('scroll', updateScrollButtons);
    }
    return () => {
        if (container) {
            container.removeEventListener('scroll', updateScrollButtons);
        }
    };
}, [newArrivals]);

  return (
    <section className='py-16 px-4 lg:px-0'>
      <style>
        {`
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>
      <div className="container mx-auto text-center mb-10 relative">
       <h2 className="text-3xl font-bold mb-4">Explore New Arrivals</h2>
       <p className="text-lg mb-8 text-gray-600">Discover the latest additions to our collection</p>

       {/* scroll button */}
       <div className="absolute right-0 bottom-[-30px] flex space-x-2">
        <button 
        onClick={() => scroll('left')} 
        disabled={!canScrollLeft}
        className={`p-2 rounded border ${
            canScrollLeft 
            ? 'bg-white text-black' 
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}>
            <FiChevronLeft className="text-2xl" />
        </button>
        <button 
        onClick={() => scroll('right')} 
        disabled={!canScrollRight} 
        className={`p-2 rounded border ${
          canScrollRight 
          ? 'bg-white text-black' 
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}>
            <FiChevronRight className="text-2xl" />
        </button>
       </div>
      </div>


        <div ref={scrollRef} 
        className={`container mx-auto overflow-x-auto flex space-x-6 relative scrollbar-hide ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            onMouseDown = {handleMouseDown}
            onMouseMove = {handleMouseMove}
            onMouseUp = {handleMouseUpOrLeave}
            onMouseLeave = {handleMouseUpOrLeave}
        >
            {newArrivals.map((product) => (
                <div key={product._id} className='min-w-[100%] sm:min-w-[50%] md:min-w-[33.33%] lg:min-w-[25%] xl:min-w-[20%] bg-white rounded-lg shadow-md overflow-hidden relative'>
                <img 
                src={product.images[0].url } 
                className='w-full h-[500px] object-cover rounded-lg'
                />
                <div className="text-lg font-semibold mb-2">{product.name}</div>
                    <div className="absolute bottom-0 left-0 right-0 bg-opacity-50 backdrop-blur-md text-white p-4 rounded-b-lg">
                        <Link to={`/product/${product._id}`} className="block">
                        <h4 className = "font-medium">{product.name}</h4>
                        <p className = "mt-1">${product.price}</p>
                        </Link>
                    </div>
                </div>
            ))}
        </div>
    </section>
  );
}

export default NewArrivals;
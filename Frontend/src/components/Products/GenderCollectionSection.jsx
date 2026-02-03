import React from 'react'
import mensCollectionImage from '../../assets/mens-collection.webp';
import womensCollectionImage from '../../assets/womens-collection.webp'
import { Link } from 'react-router-dom';
const GenderCollectionSection = () => {
  return (
    <section className='py-16 px-4 lg:px-0'>
      <div className="container mx-auto flex flex-col md:flex-row gap-8">
        {/* <h2 className="text-2xl font-bold mb-4">Shop by Gender</h2> */}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> */}
          <div className="relative flex-1">
            <img 
            src={mensCollectionImage} 
            alt="Men's Collection" 
            className="w-full h-[700px] object-cover" 
            />
            <div className="absolute bottom-8 left-8 bg-white bg-opacity-90 p-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Men's Collection
              </h2>
              <Link to="/collection/all?gender=men" 
              className="text-gray-900 underline">
                Shop Now
              </Link>
            </div>
          </div>
          <div className="relative flex-1">
            <img src={womensCollectionImage} alt="Women's Collection" className="w-full h-[700px] object-cover" />
            <div className="absolute bottom-8 left-8 bg-black bg-opacity-70 p-4">
              <h2 className="text-white text-lg font-semibold">Women's Collection</h2>
              <Link to="/collection/all?gender=women" className="text-white underline">
                Shop Now
              </Link>
            </div>
          </div>
      </div>
    </section>
  );
}

export default GenderCollectionSection
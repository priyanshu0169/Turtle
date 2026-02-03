import React from 'react'
import heroImg from '../../assets/rabbit-hero.webp'
import { Link } from 'react-router-dom'

const Hero = () => {
  return (
    <section className='relative'>
        <img src={heroImg} 
        alt="Hero" 
        className="w-full h-auto object-cover" />
        <div className="absolute inset-0 bg-black/5 flex items-center justify-center">
            <div className="text-center text-white p-6">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">Vacation <br /> Bliss</h1>
                <p className="text-lg md:text-xl tracking-tight mb-6">Discover the best products at unbeatable prices</p>
                <Link
                    to="/shop"
                    className="bg-white text-gray-950 px-6 py-3 text-lg font-medium rounded-md hover:bg-gray-200 transition-all"
                >
                    Shop Now
                </Link>
            </div>

        </div>
    </section>
  )
}

export default Hero
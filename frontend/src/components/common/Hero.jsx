import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';

const Hero = ({ navigate }) => {
  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1483181957632-8bda974cbc91?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
      title: 'Redefining',
      highlight: 'Modern Elegance',
      description: 'Discover our curated selection of premium essentials designed for the contemporary lifestyle.'
    },
    {
      image: 'https://images.pexels.com/photos/11297769/pexels-photo-11297769.jpeg',
      title: 'Find Your',
      highlight: 'Everyday Style',
      description: 'Thoughtful pieces that bring comfort, confidence, and a little inspiration to every day.'
    },
    {
      image: 'https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
      title: 'Made for',
      highlight: 'Life in Motion',
      description: 'Explore versatile essentials selected to keep up with wherever life takes you.'
    },
    {
      image: 'https://images.pexels.com/photos/27175527/pexels-photo-27175527.jpeg',
      title: 'The Details',
      highlight: 'Make the Look',
      description: 'Refresh your collection with standout details and timeless finishing touches.'
    },
    {
      image: 'https://images.unsplash.com/photo-1631856954655-966f97d809de?q=80&w=1146&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
      title: 'Curated for',
      highlight: 'Your Next Chapter',
      description: 'Find your next favorites in a collection built around quality, style, and self-expression.'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    let transitionTimeout;
    const interval = setInterval(() => {
      setFade(false);
      transitionTimeout = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
        setFade(true);
      }, 500);
    }, 10000);
    return () => {
      clearInterval(interval);
      clearTimeout(transitionTimeout);
    };
  }, [slides.length]);

  const currentSlide = slides[currentIndex];

  return (
    <section className="relative min-h-[32rem] h-[75svh] max-h-[52rem] bg-zinc-900 overflow-hidden sm:min-h-[36rem] lg:h-[80vh]">
      <img 
        src={currentSlide.image}
        alt={currentSlide.highlight}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: fade ? 0.6 : 0, transition: 'opacity 500ms' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent" />
      
      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 min-h-[32rem] h-full flex items-center py-12 sm:min-h-[36rem]">
        <div className="max-w-2xl text-white space-y-5 sm:space-y-6 animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold leading-tight tracking-tight">
            {currentSlide.title} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">{currentSlide.highlight}</span>
          </h1>
          <p className="text-base sm:text-lg text-zinc-300 max-w-md">
            {currentSlide.description}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:gap-4 sm:pt-4">
            <Button variant="secondary" onClick={() => navigate('/shop')}>Explore Shop</Button>
            <Button variant="whiteOutline" onClick={() => navigate('/shop')}>View Products</Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

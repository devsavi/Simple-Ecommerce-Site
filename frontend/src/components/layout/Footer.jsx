import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiPost, API_ENDPOINTS } from '../../utils/api';

const Footer = ({ showToast }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      await apiPost(API_ENDPOINTS.NEWSLETTER_SUBSCRIBE, { email: email.trim() });
      showToast('Successfully subscribed to newsletter!');
      setEmail('');
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      if (error.message.includes('already subscribed')) {
        showToast('Already subscribed to newsletter');
      } else {
        showToast('Failed to subscribe. Please try again.', 'danger');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <footer className="bg-zinc-900 text-white pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-28 mb-16">
        <div>
          <h2 className="text-2xl font-bold mb-6">LoopCart.</h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Your premier destination for premium fashion and lifestyle products. Discover curated collections that blend style, quality, and innovation.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-6">Shop</h4>
          <ul className="space-y-3 text-sm text-zinc-400">
            <li><Link to="/shop?filter=new" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link to="/shop?filter=trending" className="hover:text-white transition-colors">Trending</Link></li>
            <li><Link to="/shop?filter=bestsellers" className="hover:text-white transition-colors">Best Sellers</Link></li>
            <li><Link to="/shop?filter=sale" className="hover:text-white transition-colors">Sale</Link></li>
            <li><Link to="/shop" className="hover:text-white transition-colors">Categories</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-6">Support</h4>
          <ul className="space-y-3 text-sm text-zinc-400">
            <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
          </ul>
        </div>
        <div className="md:text-right">
          <h4 className="font-bold mb-6">Newsletter</h4>
          <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
            <input
              type="email"
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-zinc-800 border-none outline-none px-4 py-2 w-full text-sm"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-white text-black px-4 py-2 font-bold text-sm self-end disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'JOINING...' : 'JOIN'}
            </button>
          </form>
        </div>
      </div>
      <div className="max-w-7xl mx-auto border-t border-zinc-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-zinc-500">
        <p>&copy; 2025 LoopCart. All rights reserved.</p>
        <div className="flex gap-4 mt-4 md:mt-0">
          <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

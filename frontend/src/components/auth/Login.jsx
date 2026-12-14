import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { authService } from '../../services';

const Login = ({ handleLogin }) => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Try API login first
      const response = await authService.login(usernameOrEmail, pass);
      handleLogin(usernameOrEmail, pass); // Fallback to existing logic
    } catch (apiError) {
      // Display the actual API error message
      const errorMessage = apiError.message || 'Login failed. Please try again.';
      let displayError = errorMessage;
      
      // Show "Invalid Username or Password" for 400 Bad Request errors
      if (errorMessage.includes('400') || errorMessage.includes('Bad Request') || errorMessage === 'Invalid credentials') {
        displayError = 'Invalid Username or Password';
      }
      
      setError(displayError);
      console.warn('API login failed:', apiError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-zinc-50">
      <div className="bg-white p-8 shadow-xl max-w-md w-full">
        <h2 className="text-2xl font-bold mb-6 text-center">Welcome Back</h2>
        {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Enter email or username" type="text" value={usernameOrEmail} onChange={e => setUsernameOrEmail(e.target.value)} required />
          <div className="relative">
            <Input 
              label="Password" 
              type={showPassword ? "text" : "password"}
              value={pass} 
              onChange={e => setPass(e.target.value)} 
              required 
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-10 text-zinc-400 hover:text-zinc-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-zinc-600">
            Don't have an account? <Link to="/register" className="text-zinc-900 italic hover:underline">Create a new account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

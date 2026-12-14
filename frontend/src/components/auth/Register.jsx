import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { authService } from '../../services';

const Register = ({ handleRegister, navigate }) => {
  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: user info
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [userInfo, setUserInfo] = useState({
    username: '',
    password: '',
    fullName: '',
    address: '',
    phoneNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (step === 1) {
        // Send OTP
        await authService.sendOtp(email);
        setStep(2);
      } else if (step === 2) {
        // Verify OTP
        await authService.verifyOtp(email, otp);
        setSuccessMessage('Email verified successfully! Please complete your account details.');
        setStep(3);
      } else if (step === 3) {
        // Register new user
        const userData = {
          email,
          ...userInfo
        };
        await authService.registerNewUser(userData);
        // After successful registration, automatically login
        const loginResponse = await authService.login(userInfo.username, userInfo.password);
        handleRegister(loginResponse.user);
      }
    } catch (error) {
      setError(step === 1 ? (error.message || 'Failed to send OTP. Please try again.') :
               step === 2 ? 'Invalid OTP. Please try again.' :
               'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserInfoChange = (e) => {
    setUserInfo({ ...userInfo, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-zinc-50">
      <div className="bg-white p-8 shadow-xl max-w-md w-full">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {step === 1 ? 'Create Account' : step === 2 ? 'Verify Your Email' : 'Complete Your Profile'}
        </h2>
        
        {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}
        {successMessage && <div className="text-green-500 text-sm mb-4 text-center">{successMessage}</div>}
        
        {step === 1 && (
          <p className="text-zinc-600 text-sm mb-6 text-center">
            Enter your email address to receive a verification code
          </p>
        )}
        
        {step === 2 && (
          <p className="text-zinc-600 text-sm mb-6 text-center">
            We've sent a 6-digit code to <strong>{email}</strong>
          </p>
        )}
        
        {step === 3 && (
          <p className="text-zinc-600 text-sm mb-6 text-center">
            Almost done! Please provide your account details
          </p>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <Input 
              label="Email Address" 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          )}
          
          {step === 2 && (
            <Input 
              label="Verification Code" 
              type="text" 
              value={otp} 
              onChange={e => setOtp(e.target.value)} 
              placeholder="Enter 6-digit code"
              maxLength="6"
              required 
            />
          )}
          
          {step === 3 && (
            <>
              <Input 
                label="Email Address" 
                type="email" 
                value={email} 
                readOnly 
                className="bg-zinc-50"
              />
              <Input 
                label="Username" 
                name="username"
                value={userInfo.username} 
                onChange={handleUserInfoChange} 
                required 
              />
              <div className="relative">
                <Input 
                  label="Password" 
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={userInfo.password} 
                  onChange={handleUserInfoChange} 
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
              <Input 
                label="Full Name" 
                name="fullName"
                value={userInfo.fullName} 
                onChange={handleUserInfoChange} 
                required 
              />
              <Input 
                label="Address" 
                name="address"
                value={userInfo.address} 
                onChange={handleUserInfoChange} 
                required 
              />
              <Input 
                label="Phone Number" 
                name="phoneNumber"
                type="tel"
                value={userInfo.phoneNumber} 
                onChange={handleUserInfoChange} 
                required 
              />
            </>
          )}
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              step === 1 ? 'Sending...' : step === 2 ? 'Verifying...' : 'Creating Account...'
            ) : (
              step === 3 ? 'Create Account' : 'Next'
            )}
          </Button>
        </form>
        
        {step === 2 && (
          <div className="mt-6 text-center">
            <button 
              onClick={() => setStep(1)} 
              className="text-zinc-600 text-sm hover:text-zinc-900 underline"
            >
              Change email address
            </button>
          </div>
        )}
        
        {step === 3 && (
          <div className="mt-6 text-center">
            <button 
              onClick={() => setStep(2)} 
              className="text-zinc-600 text-sm hover:text-zinc-900 underline"
            >
              Back to verification
            </button>
          </div>
        )}
        <div className="mt-6 text-center">
          <p className="text-sm text-zinc-600">
            Already have an account? <button onClick={() => navigate('/login')} className="text-zinc-900 italic hover:underline">Login</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;

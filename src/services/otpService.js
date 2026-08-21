import { apiRequest } from './apiClient';

function sendOtp(mobileNo) {
  return apiRequest('/api/otp/send', { method: 'POST', auth: false, body: { mobileNo } });
}

function resendOtp(mobileNo) {
  return apiRequest('/api/otp/resend', { method: 'POST', auth: false, body: { mobileNo } });
}

function verifyOtp(mobileNo, otp) {
  return apiRequest('/api/otp/verify', { method: 'POST', auth: false, body: { mobileNo, otp } });
}

const otpService = { sendOtp, resendOtp, verifyOtp };

export default otpService;

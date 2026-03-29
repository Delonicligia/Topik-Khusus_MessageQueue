// Email Configuration - Gmail SMTP
// Simplified configuration

export const emailConfig = {
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT) || 587,
  secure: false, // false for port 587, true for port 465
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
};

// Validate email configuration
export const validateEmailConfig = () => {
  const errors = [];

  if (!process.env.MAIL_USER) {
    errors.push('MAIL_USER is required');
  }
  if (!process.env.MAIL_PASS) {
    errors.push('MAIL_PASS is required');
  }
  if (!process.env.MAIL_HOST) {
    errors.push('MAIL_HOST is required');
  }
  if (!process.env.MAIL_PORT) {
    errors.push('MAIL_PORT is required');
  }

  if (errors.length > 0) {
    console.warn('⚠️  Email Configuration Errors:');
    errors.forEach(err => console.warn(`   - ${err}`));
    return false;
  }

  return true;
};

export default {
  emailConfig,
  validateEmailConfig,
};

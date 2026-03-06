import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Link,
  InputAdornment,
  IconButton,
  useTheme,
  alpha,
  Checkbox,
  FormControlLabel,
  Divider,
  Grid,
  Alert,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  MusicNote as MusicNoteIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
  });
  const [errors, setErrors] = useState({});

  const steps = ['Account Details', 'Security', 'Review'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: null,
      });
    }
  };

  const validateStep = () => {
    const newErrors = {};

    if (activeStep === 0) {
      if (!formData.username) {
        newErrors.username = 'Username is required';
      } else if (formData.username.length < 3) {
        newErrors.username = 'Username must be at least 3 characters';
      }

      if (!formData.email) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Email is invalid';
      }
    }

    if (activeStep === 1) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }

      if (!formData.password2) {
        newErrors.password2 = 'Please confirm your password';
      } else if (formData.password !== formData.password2) {
        newErrors.password2 = 'Passwords do not match';
      }
    }

    if (activeStep === 2) {
      if (!acceptTerms) {
        newErrors.terms = 'You must accept the terms and conditions';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    const result = await register(formData);
    if (result.success) {
      navigate('/');
    } else {
      setErrors({ submit: result.error || 'Registration failed' });
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleClickShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  // Password strength indicator
  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.1)} 0%, ${alpha(theme.palette.background.default, 1)} 100%)`,
        position: 'relative',
        py: 4,
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Grid container spacing={4} alignItems="center" justifyContent="center">
          {/* GIF Section */}
          <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box
              sx={{
                position: 'relative',
                borderRadius: 4,
                overflow: 'hidden',
                boxShadow: `0 20px 40px ${alpha(theme.palette.primary.main, 0.3)}`,
                animation: 'float 6s ease-in-out infinite',
                '@keyframes float': {
                  '0%, 100%': {
                    transform: 'translateY(0px)',
                  },
                  '50%': {
                    transform: 'translateY(-20px)',
                  },
                },
              }}
            >
              <img
                src="/download.jpg"
                alt="Music Visualizer"
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  borderRadius: '16px',
                }}
              />
              
              {/* Overlay Text */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  p: 4,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                  color: 'white',
                }}
              >
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                  Join the Music
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Create your account and start your musical journey
                </Typography>
              </Box>
            </Box>

            {/* Feature List */}
            <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
              {['Free Account', 'Unlimited Skips', 'Offline Mode'].map((feature) => (
                <Paper
                  key={feature}
                  sx={{
                    p: 1.5,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    borderRadius: 2,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  }}
                >
                  <Typography variant="caption" color="primary.main" fontWeight="bold">
                    {feature}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Grid>

          {/* Registration Form Section */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Logo */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 3,
                }}
              >
                <MusicNoteIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 'bold',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Spotify Clone
                </Typography>
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  width: '100%',
                  maxWidth: 450,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  backdropFilter: 'blur(10px)',
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.common.white, 0.1)}`,
                }}
              >
                <Typography
                  component="h1"
                  variant="h5"
                  align="center"
                  gutterBottom
                  fontWeight="bold"
                >
                  Create Account
                </Typography>
                
                <Typography
                  variant="body2"
                  color="text.secondary"
                  align="center"
                  sx={{ mb: 3 }}
                >
                  Sign up to start listening
                </Typography>

                {/* Stepper */}
                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>

                {errors.submit && (
                  <Alert 
                    severity="error" 
                    sx={{ 
                      mb: 3,
                      borderRadius: 2,
                    }} 
                    onClose={() => setErrors({ ...errors, submit: null })}
                  >
                    {errors.submit}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                  {/* Step 1: Account Details */}
                  {activeStep === 0 && (
                    <>
                      <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="username"
                        label="Username"
                        name="username"
                        autoComplete="username"
                        autoFocus
                        value={formData.username}
                        onChange={handleChange}
                        error={!!errors.username}
                        helperText={errors.username}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.common.white, 0.05),
                            '&:hover': {
                              bgcolor: alpha(theme.palette.common.white, 0.08),
                            },
                            '&.Mui-focused': {
                              bgcolor: alpha(theme.palette.common.white, 0.1),
                            },
                          },
                        }}
                      />
                      
                      <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label="Email Address"
                        name="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        error={!!errors.email}
                        helperText={errors.email}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.common.white, 0.05),
                            '&:hover': {
                              bgcolor: alpha(theme.palette.common.white, 0.08),
                            },
                            '&.Mui-focused': {
                              bgcolor: alpha(theme.palette.common.white, 0.1),
                            },
                          },
                        }}
                      />
                    </>
                  )}

                  {/* Step 2: Security */}
                  {activeStep === 1 && (
                    <>
                      <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password"
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        value={formData.password}
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <LockIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                onClick={handleClickShowPassword}
                                edge="end"
                                size="small"
                              >
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.common.white, 0.05),
                            '&:hover': {
                              bgcolor: alpha(theme.palette.common.white, 0.08),
                            },
                            '&.Mui-focused': {
                              bgcolor: alpha(theme.palette.common.white, 0.1),
                            },
                          },
                        }}
                      />

                      {/* Password Strength Indicator */}
                      {formData.password && (
                        <Box sx={{ mt: 1, mb: 2 }}>
                          <Box sx={{ display: 'flex', gap: 0.5, mb: 0.5 }}>
                            {[1, 2, 3, 4].map((level) => (
                              <Box
                                key={level}
                                sx={{
                                  flex: 1,
                                  height: 4,
                                  borderRadius: 2,
                                  bgcolor: level <= passwordStrength 
                                    ? level === 1 ? 'error.main'
                                      : level === 2 ? 'warning.main'
                                      : level === 3 ? 'info.main'
                                      : 'success.main'
                                    : alpha(theme.palette.common.white, 0.1),
                                  transition: 'bgcolor 0.3s',
                                }}
                              />
                            ))}
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            Password strength: {
                              passwordStrength === 0 ? 'Very Weak' :
                              passwordStrength === 1 ? 'Weak' :
                              passwordStrength === 2 ? 'Fair' :
                              passwordStrength === 3 ? 'Good' : 'Strong'
                            }
                          </Typography>
                        </Box>
                      )}
                      
                      <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password2"
                        label="Confirm Password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="password2"
                        value={formData.password2}
                        onChange={handleChange}
                        error={!!errors.password2}
                        helperText={errors.password2}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <CheckCircleIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle confirm password visibility"
                                onClick={handleClickShowConfirmPassword}
                                edge="end"
                                size="small"
                              >
                                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.common.white, 0.05),
                            '&:hover': {
                              bgcolor: alpha(theme.palette.common.white, 0.08),
                            },
                            '&.Mui-focused': {
                              bgcolor: alpha(theme.palette.common.white, 0.1),
                            },
                          },
                        }}
                      />
                    </>
                  )}

                  {/* Step 3: Review */}
                  {activeStep === 2 && (
                    <>
                      <Paper
                        sx={{
                          p: 2,
                          mb: 3,
                          bgcolor: alpha(theme.palette.primary.main, 0.05),
                          borderRadius: 2,
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                        }}
                      >
                        <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                          Account Summary
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Username: {formData.username}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Email: {formData.email}
                        </Typography>
                      </Paper>

                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            color="primary"
                          />
                        }
                        label={
                          <Typography variant="body2" color="text.secondary">
                            I accept the{' '}
                            <Link href="#" sx={{ color: 'primary.main' }}>
                              Terms of Service
                            </Link>{' '}
                            and{' '}
                            <Link href="#" sx={{ color: 'primary.main' }}>
                              Privacy Policy
                            </Link>
                          </Typography>
                        }
                      />
                      {errors.terms && (
                        <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                          {errors.terms}
                        </Typography>
                      )}
                    </>
                  )}

                  {/* Navigation Buttons */}
                  <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                    {activeStep > 0 && (
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={handleBack}
                        sx={{
                          borderRadius: 2,
                          py: 1.5,
                          borderColor: alpha(theme.palette.common.white, 0.2),
                          '&:hover': {
                            borderColor: 'primary.main',
                          },
                        }}
                      >
                        Back
                      </Button>
                    )}
                    
                    {activeStep < steps.length - 1 ? (
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={handleNext}
                        sx={{
                          borderRadius: 2,
                          py: 1.5,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                          '&:hover': {
                            transform: 'scale(1.02)',
                          },
                          transition: 'all 0.2s',
                        }}
                      >
                        Next
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{
                          borderRadius: 2,
                          py: 1.5,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                          '&:hover': {
                            transform: 'scale(1.02)',
                          },
                          transition: 'all 0.2s',
                        }}
                      >
                        Create Account
                      </Button>
                    )}
                  </Box>

                  <Divider sx={{ my: 3 }}>
                    <Typography variant="caption" color="text.secondary">
                      OR
                    </Typography>
                  </Divider>

                  <Box textAlign="center">
                    <Typography variant="body2" color="text.secondary" display="inline">
                      Already have an account?{' '}
                    </Typography>
                    <Link
                      component={RouterLink}
                      to="/login"
                      variant="body2"
                      sx={{
                        color: 'primary.main',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      Sign In
                    </Link>
                  </Box>
                </Box>
              </Paper>

              {/* Footer Links */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 3,
                  mt: 3,
                  justifyContent: 'center',
                }}
              >
                <Link
                  href="#"
                  variant="caption"
                  sx={{
                    color: alpha(theme.palette.common.white, 0.6),
                    textDecoration: 'none',
                    '&:hover': {
                      color: 'primary.main',
                    },
                  }}
                >
                  Privacy Policy
                </Link>
                <Link
                  href="#"
                  variant="caption"
                  sx={{
                    color: alpha(theme.palette.common.white, 0.6),
                    textDecoration: 'none',
                    '&:hover': {
                      color: 'primary.main',
                    },
                  }}
                >
                  Terms of Service
                </Link>
                <Link
                  href="#"
                  variant="caption"
                  sx={{
                    color: alpha(theme.palette.common.white, 0.6),
                    textDecoration: 'none',
                    '&:hover': {
                      color: 'primary.main',
                    },
                  }}
                >
                  Contact
                </Link>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Register;
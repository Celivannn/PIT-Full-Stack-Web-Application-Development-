import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  useTheme,
  alpha,
  Fade,
  Grow,
} from '@mui/material';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import { keyframes } from '@mui/system';

// Animations
const pulse = keyframes`
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;

const float = keyframes`
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
  100% {
    transform: translateY(0px);
  }
`;

const glow = keyframes`
  0% {
    filter: drop-shadow(0 0 5px ${alpha('#1DB954', 0.5)});
  }
  50% {
    filter: drop-shadow(0 0 20px ${alpha('#1DB954', 0.8)});
  }
  100% {
    filter: drop-shadow(0 0 5px ${alpha('#1DB954', 0.5)});
  }
`;

const rotate = keyframes`
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
`;

const wave = keyframes`
  0% {
    transform: translateX(0) translateZ(0) scaleY(1);
  }
  50% {
    transform: translateX(-25%) translateZ(0) scaleY(0.8);
  }
  100% {
    transform: translateX(-50%) translateZ(0) scaleY(1);
  }
`;

const SplashScreen = ({ onFinish }) => {
  const theme = useTheme();
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate loading progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 20);

    // Auto-hide splash screen after 3 seconds
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(() => {
        if (onFinish) onFinish();
      }, 1000); // Wait for fade out animation
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [onFinish]);

  if (!show) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)} 0%, ${alpha(theme.palette.background.default, 0.98)} 100%)`,
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Animated Background Waves */}
      <Box
        sx={{
          position: 'absolute',
          width: '200%',
          height: '200%',
          background: `repeating-linear-gradient(
            45deg,
            ${alpha(theme.palette.primary.main, 0.03)} 0px,
            ${alpha(theme.palette.primary.main, 0.03)} 20px,
            ${alpha(theme.palette.primary.main, 0.06)} 20px,
            ${alpha(theme.palette.primary.main, 0.06)} 40px
          )`,
          animation: `${rotate} 60s linear infinite`,
          opacity: 0.5,
        }}
      />

      {/* Floating Music Notes */}
      {[...Array(12)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `${float} ${3 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 2}s`,
            opacity: 0.1 + Math.random() * 0.2,
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        >
          <MusicNoteIcon
            sx={{
              fontSize: 20 + Math.random() * 30,
              color: theme.palette.primary.main,
            }}
          />
        </Box>
      ))}

      {/* Main Content */}
      <Fade in={show} timeout={1000}>
        <Box
          sx={{
            position: 'relative',
            textAlign: 'center',
            zIndex: 1,
          }}
        >
          {/* Logo Container */}
          <Grow in={show} timeout={1500}>
            <Box
              sx={{
                position: 'relative',
                mb: 4,
              }}
            >
              {/* Glow Effect */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 200,
                  height: 200,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.3)} 0%, transparent 70%)`,
                  animation: `${pulse} 3s ease-in-out infinite`,
                }}
              />

              {/* Music Note Icon */}
              <Box
                sx={{
                  position: 'relative',
                  animation: `${float} 3s ease-in-out infinite, ${glow} 2s ease-in-out infinite`,
                }}
              >
                <MusicNoteIcon
                  sx={{
                    fontSize: 120,
                    color: theme.palette.primary.main,
                    filter: `drop-shadow(0 0 20px ${alpha(theme.palette.primary.main, 0.5)})`,
                  }}
                />
              </Box>

              {/* Rotating Rings */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 180,
                  height: 180,
                  borderRadius: '50%',
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  borderTop: `2px solid ${theme.palette.primary.main}`,
                  animation: `${rotate} 2s linear infinite`,
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 140,
                  height: 140,
                  borderRadius: '50%',
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  borderBottom: `2px solid ${theme.palette.primary.main}`,
                  animation: `${rotate} 3s linear infinite reverse`,
                }}
              />
            </Box>
          </Grow>

          {/* App Name */}
          <Grow in={show} timeout={2000}>
            <Typography
              variant="h1"
              sx={{
                fontWeight: 900,
                fontSize: { xs: '3rem', sm: '4rem', md: '5rem' },
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                textShadow: `0 0 30px ${alpha(theme.palette.primary.main, 0.3)}`,
                animation: `${glow} 2s ease-in-out infinite`,
              }}
            >
              Vibezzz
            </Typography>
          </Grow>

          {/* Tagline */}
          <Fade in={show} timeout={2500}>
            <Typography
              variant="h6"
              sx={{
                color: alpha(theme.palette.common.white, 0.7),
                mb: 4,
                fontWeight: 300,
                letterSpacing: '0.05em',
              }}
            >
              Feel the rhythm, live the vibe
            </Typography>
          </Fade>

          {/* Loading Progress */}
          <Box sx={{ width: 300, mx: 'auto', mt: 4 }}>
            <Box
              sx={{
                height: 4,
                bgcolor: alpha(theme.palette.primary.main, 0.2),
                borderRadius: 2,
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  height: '100%',
                  width: `${progress}%`,
                  background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  borderRadius: 2,
                  transition: 'width 0.1s linear',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: `linear-gradient(90deg, transparent, ${alpha(theme.palette.common.white, 0.3)}, transparent)`,
                    animation: `${wave} 1.5s ease-in-out infinite`,
                  },
                }}
              />
            </Box>
            <Typography
              variant="caption"
              sx={{
                color: alpha(theme.palette.common.white, 0.5),
                mt: 1,
                display: 'block',
              }}
            >
              Loading amazing music...
            </Typography>
          </Box>

          {/* Version */}
          <Typography
            variant="caption"
            sx={{
              position: 'absolute',
              bottom: -50,
              left: '50%',
              transform: 'translateX(-50%)',
              color: alpha(theme.palette.common.white, 0.3),
              whiteSpace: 'nowrap',
            }}
          >
            Version 1.0.0
          </Typography>
        </Box>
      </Fade>
    </Box>
  );
};

export default SplashScreen;
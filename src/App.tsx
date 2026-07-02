import './App.css';
import { useEffect, useState } from 'react';
import axios from 'axios';

import { useTranslation } from 'react-i18next';

// MUI
import { ThemeProvider, createTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Typography,
} from '@mui/material';

const theme = createTheme({
  typography: {
    fontFamily: 'IBM',
  },
});

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const WEATHER_URL = import.meta.env.VITE_WEATHER_URL;

const LOCATION = {
  lat: 36.1911,
  lon: 44.0092,
};

interface WeatherData {
  name: string;
  weather: {
    description: string;
    icon: string;
  }[];
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  wind: {
    speed: number;
  };
}

export default function App() {
  const { t, i18n } = useTranslation();
  const [local, setLocal] = useState('ar');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    i18n.changeLanguage(local);
    
  }, [local]);

  function handleLanguageChange() {
    if (local === 'en') {
      setLocal('ar');
    } else {
      setLocal('en');
    }
  }

  const getWeather = async () => {

    try {
      setLoading(true);
      setError('');

      const { data } = await axios.get<WeatherData>(WEATHER_URL, {
        params: {
          lat: LOCATION.lat,
          lon: LOCATION.lon,
          appid: API_KEY,
          units: 'metric',
        },
      });

      setWeather(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load weather.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWeather();
  }, []);

  if (loading) {
    return (
      <Box
        sx={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <CircularProgress size={70} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          height: '100vh',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Typography color="error" variant="h5">
          {error}
        </Typography>
      </Box>
    );
  }

  if (!weather) {
    return null;
  }

  const { name, weather: weatherInfo, main, wind } = weather;

  const icon = weatherInfo[0].icon;

  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg,#1565C0 0%, #42A5F5 100%)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 2,
        }}
      >
        <Container maxWidth="sm">
          <Paper
            dir={local === 'ar' ? 'rtl' : 'ltr'}
            elevation={15}
            sx={{
              borderRadius: 5,
              p: 4,
              background: 'rgba(255,255,255,.15)',
              backdropFilter: 'blur(18px)',
              color: '#fff',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <Typography>{today}</Typography>

              <Typography
                variant="h3"
                sx={{
                  fontWeight: 700,
                }}
              >
                {t(name)}
              </Typography>
            </Box>

            <Divider
              sx={{
                my: 3,
                bgcolor: 'rgba(255,255,255,.3)',
              }}
            />

            {/* Weather */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 3,
              }}
            >
              <Box>
                <Typography
                  variant="h1"
                  sx={{
                    fontWeight: 700,
                  }}
                >
                  {Math.round(main.temp)}°
                </Typography>

                <Typography variant="h5">
                  {t(weatherInfo[0].description)}
                </Typography>

                <Typography sx={{ mt: 2 }}>
                  {t("min")}: {Math.round(main.temp_min)}°
                </Typography>

                <Typography>{t("max")}: {Math.round(main.temp_max)}°</Typography>

                <Typography>{t("humidity")}: {main.humidity}%</Typography>

                <Typography>{t("wind")}: {wind.speed} m/s</Typography>
              </Box>

              <img
                src={`https://openweathermap.org/img/wn/${icon}@4x.png`}
                alt={weatherInfo[0].description}
                width={180}
                height={180}
              />
            </Box>
          </Paper>

          <Box
            sx={{
              mt: 3,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <Button variant="contained" size="large" onClick={handleLanguageChange}>
              {local === 'ar' ? 'English' : 'العربية'}
            </Button>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

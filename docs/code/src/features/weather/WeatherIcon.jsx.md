# src/features/weather/WeatherIcon.jsx

Maps OpenWeatherMap icon codes to bundled Meteocons SVGs and exposes `iconToScene` for the forecast backdrop. Each instance suffixes SVG IDs so gradients and clips resolve locally even when icons repeat across forecasts.

SVG animations use SMIL. Their native pause and resume methods respect the system motion preference and a zero animation speed.

Reviewed: 9a9a588e

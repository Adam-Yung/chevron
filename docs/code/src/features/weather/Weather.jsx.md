# src/features/weather/Weather.jsx

The regular weather button combines the clock, temperature and icon. It shows the bare clock before data arrives. The optional `compact` prop replaces the clock with a location where space permits and renders nothing without weather data.

Both buttons use the configured location and units and open the same forecast dialog. The modal receives the temperature symbol, forecast limit and cache state.

Reviewed: 97fc86fd

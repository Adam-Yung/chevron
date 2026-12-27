# src/features/weather/WeatherModal.jsx

The forecast opens in a shared Dialog portalled into `dialogRoot()`. Its sky follows current conditions. The high and low temperatures, humidity, wind, visibility if present and apparent temperature precede a forecast strip that stacks on phones.

Wind uses mph for imperial and m/s otherwise. The forecast respects the configured day limit and the current unit symbol controls the temperature colours.

Reviewed: cdfec6d0

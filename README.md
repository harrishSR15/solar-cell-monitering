# Microgrid Energy Monitoring System

A web-based dashboard for monitoring energy generation, consumption, and system health in small local microgrids. The system simulates Arduino-based sensor data collection and displays real-time graphs and metrics.

## Features

- **Real-time Monitoring**: Live updates of solar generation, consumption, and system health
- **Interactive Charts**: Four different chart types showing energy trends
- **System Metrics**: Voltage, current, frequency, temperature, and battery level monitoring
- **Arduino Simulation**: Simulates data from Arduino sensors with realistic variations
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Files

- `index.html` - Main HTML structure
- `styles.css` - Styling and responsive design
- `script.js` - JavaScript for data simulation and chart updates
- `arduino_example.ino` - Example Arduino code for actual hardware integration

## How to Use

1. **Web Interface Only (Current Setup)**:
   - Simply open `index.html` in a web browser
   - The system will automatically simulate Arduino data
   - Charts update every 3 seconds with random data

2. **With Actual Arduino Hardware**:
   - Upload `arduino_example.ino` to your Arduino board
   - Connect sensors for voltage, current, temperature, etc.
   - Modify `script.js` to read from serial port instead of simulation
   - Use Web Serial API or a backend server to bridge Arduino and web interface

## Dashboard Components

### Stat Cards
- **Solar Generation**: Current solar power output in kW
- **Consumption**: Current energy consumption in kW
- **Net Energy**: Difference between generation and consumption
- **System Health**: Overall system health percentage

### Charts
1. **Solar Generation Chart**: Line graph showing solar power over time
2. **Consumption Chart**: Line graph showing energy consumption over time
3. **System Health Chart**: Line graph showing system health metrics
4. **Energy Balance Chart**: Stacked bar chart comparing generation vs consumption

### System Details
- Voltage (V)
- Current (A)
- Frequency (Hz)
- Temperature (°C)
- Battery Level (%)
- Last Update Time

## Technical Details

- Uses Chart.js library for graph visualization
- Updates every 3 seconds (configurable)
- Maintains last 20 data points per chart
- Simulates realistic day/night solar generation patterns
- Random variations simulate real-world sensor noise

## Future Enhancements

- Connect to actual Arduino via Web Serial API
- Add data logging and historical analysis
- Implement alerts and notifications
- Add export functionality for reports
- Support for multiple microgrids

## Browser Compatibility

Works on all modern browsers that support:
- ES6 JavaScript
- Chart.js library
- CSS Grid and Flexbox

## License

Free to use and modify for your projects.


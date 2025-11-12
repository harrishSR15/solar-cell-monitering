// Arduino Data Simulation
class ArduinoSimulator {
    constructor() {
        this.solarGeneration = 0;
        this.consumption = 0;
        this.voltage = 0;
        this.current = 0;
        this.frequency = 0;
        this.temperature = 0;
        this.batteryLevel = 0;
        this.systemHealth = 100;
    }

    // Simulate reading from Arduino sensors
    readData() {
        // Solar generation: 0-15 kW (higher during day simulation)
        const hour = new Date().getHours();
        const dayFactor = hour >= 6 && hour <= 18 ? 
            Math.sin((hour - 6) * Math.PI / 12) : 0.1;
        this.solarGeneration = Math.max(0, (Math.random() * 15 + 5) * dayFactor);
        
        // Consumption: 2-12 kW (varies throughout day)
        const consumptionBase = 5 + Math.sin(hour * Math.PI / 12) * 3;
        this.consumption = consumptionBase + (Math.random() * 4 - 2);
        
        // Voltage: 220-240V (AC grid)
        this.voltage = 230 + (Math.random() * 20 - 10);
        
        // Current: calculated from power
        this.current = (this.consumption * 1000) / this.voltage;
        
        // Frequency: 49.5-50.5 Hz
        this.frequency = 50 + (Math.random() * 1 - 0.5);
        
        // Temperature: 20-45°C
        this.temperature = 25 + (Math.random() * 25);
        
        // Battery level: 20-100%
        this.batteryLevel = Math.max(20, Math.min(100, 
            this.batteryLevel + (Math.random() * 2 - 1)));
        
        // System health: 85-100%
        this.systemHealth = Math.max(85, Math.min(100, 
            this.systemHealth + (Math.random() * 2 - 1)));
        
        return {
            solar: this.solarGeneration,
            consumption: this.consumption,
            net: this.solarGeneration - this.consumption,
            voltage: this.voltage,
            current: this.current,
            frequency: this.frequency,
            temperature: this.temperature,
            battery: this.batteryLevel,
            health: this.systemHealth
        };
    }
}

// Chart Manager
class ChartManager {
    constructor() {
        this.maxDataPoints = 20;
        this.labels = [];
        this.solarData = [];
        this.consumptionData = [];
        this.healthData = [];
        this.balanceData = [];
        
        this.initCharts();
        this.initLabels();
    }

    initLabels() {
        for (let i = this.maxDataPoints - 1; i >= 0; i--) {
            const date = new Date();
            date.setSeconds(date.getSeconds() - i * 3);
            this.labels.push(date.toLocaleTimeString());
        }
    }

    initCharts() {
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: true,
            animation: {
                duration: 750
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        };

        // Solar Generation Chart
        const solarCtx = document.getElementById('solar-chart').getContext('2d');
        this.solarChart = new Chart(solarCtx, {
            type: 'line',
            data: {
                labels: this.labels,
                datasets: [{
                    label: 'Solar Generation (kW)',
                    data: this.solarData,
                    borderColor: '#FFA726',
                    backgroundColor: 'rgba(255, 167, 38, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: chartOptions
        });

        // Consumption Chart
        const consumptionCtx = document.getElementById('consumption-chart').getContext('2d');
        this.consumptionChart = new Chart(consumptionCtx, {
            type: 'line',
            data: {
                labels: this.labels,
                datasets: [{
                    label: 'Consumption (kW)',
                    data: this.consumptionData,
                    borderColor: '#42A5F5',
                    backgroundColor: 'rgba(66, 165, 245, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: chartOptions
        });

        // System Health Chart
        const healthCtx = document.getElementById('health-chart').getContext('2d');
        this.healthChart = new Chart(healthCtx, {
            type: 'line',
            data: {
                labels: this.labels,
                datasets: [{
                    label: 'System Health (%)',
                    data: this.healthData,
                    borderColor: '#66BB6A',
                    backgroundColor: 'rgba(102, 187, 106, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                ...chartOptions,
                scales: {
                    ...chartOptions.scales,
                    y: {
                        ...chartOptions.scales.y,
                        max: 100,
                        min: 0
                    }
                }
            }
        });

        // Energy Balance Chart
        const balanceCtx = document.getElementById('balance-chart').getContext('2d');
        this.balanceChart = new Chart(balanceCtx, {
            type: 'bar',
            data: {
                labels: this.labels,
                datasets: [
                    {
                        label: 'Generation (kW)',
                        data: this.balanceData.map(d => d > 0 ? d : 0),
                        backgroundColor: 'rgba(76, 175, 80, 0.7)',
                        borderColor: '#4CAF50',
                        borderWidth: 2
                    },
                    {
                        label: 'Consumption (kW)',
                        data: this.balanceData.map(d => d < 0 ? Math.abs(d) : 0),
                        backgroundColor: 'rgba(244, 67, 54, 0.7)',
                        borderColor: '#F44336',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                ...chartOptions,
                scales: {
                    ...chartOptions.scales,
                    x: {
                        stacked: true
                    },
                    y: {
                        stacked: true
                    }
                }
            }
        });
    }

    updateCharts(data) {
        const now = new Date().toLocaleTimeString();
        
        // Update labels (shift and add new)
        this.labels.shift();
        this.labels.push(now);
        
        // Update data arrays
        this.solarData.push(data.solar);
        this.consumptionData.push(data.consumption);
        this.healthData.push(data.health);
        this.balanceData.push(data.net);
        
        // Keep only last N points
        if (this.solarData.length > this.maxDataPoints) {
            this.solarData.shift();
            this.consumptionData.shift();
            this.healthData.shift();
            this.balanceData.shift();
        }
        
        // Update charts
        this.solarChart.data.labels = this.labels;
        this.solarChart.data.datasets[0].data = this.solarData;
        this.solarChart.update('none');
        
        this.consumptionChart.data.labels = this.labels;
        this.consumptionChart.data.datasets[0].data = this.consumptionData;
        this.consumptionChart.update('none');
        
        this.healthChart.data.labels = this.labels;
        this.healthChart.data.datasets[0].data = this.healthData;
        this.healthChart.update('none');
        
        this.balanceChart.data.labels = this.labels;
        this.balanceChart.data.datasets[0].data = this.balanceData.map(d => d > 0 ? d : 0);
        this.balanceChart.data.datasets[1].data = this.balanceData.map(d => d < 0 ? Math.abs(d) : 0);
        this.balanceChart.update('none');
    }
}

// UI Updater
class UIUpdater {
    constructor() {
        this.previousSolar = 0;
        this.previousConsumption = 0;
    }

    update(data) {
        // Update stat cards
        document.getElementById('solar-value').textContent = 
            `${data.solar.toFixed(2)} kW`;
        document.getElementById('consumption-value').textContent = 
            `${data.consumption.toFixed(2)} kW`;
        document.getElementById('net-value').textContent = 
            `${Math.abs(data.net).toFixed(2)} kW`;
        document.getElementById('health-value').textContent = 
            `${data.health.toFixed(1)}%`;
        
        // Update change indicators
        const solarChange = data.solar - this.previousSolar;
        const consumptionChange = data.consumption - this.previousConsumption;
        
        const solarChangeEl = document.getElementById('solar-change');
        const consumptionChangeEl = document.getElementById('consumption-change');
        
        solarChangeEl.textContent = `${solarChange >= 0 ? '+' : ''}${solarChange.toFixed(1)} kW`;
        solarChangeEl.style.color = solarChange >= 0 ? '#4caf50' : '#f44336';
        
        consumptionChangeEl.textContent = `${consumptionChange >= 0 ? '+' : ''}${consumptionChange.toFixed(1)} kW`;
        consumptionChangeEl.style.color = consumptionChange >= 0 ? '#f44336' : '#4caf50';
        
        // Update net energy status
        const netChangeEl = document.getElementById('net-change');
        if (data.net > 0) {
            netChangeEl.textContent = 'Exporting to Grid';
            netChangeEl.style.color = '#4caf50';
        } else {
            netChangeEl.textContent = 'Importing from Grid';
            netChangeEl.style.color = '#f44336';
        }
        
        // Update health status
        const healthStatusEl = document.getElementById('health-status');
        if (data.health >= 95) {
            healthStatusEl.textContent = 'Optimal';
            healthStatusEl.style.color = '#4caf50';
        } else if (data.health >= 90) {
            healthStatusEl.textContent = 'Good';
            healthStatusEl.style.color = '#8bc34a';
        } else {
            healthStatusEl.textContent = 'Warning';
            healthStatusEl.style.color = '#ff9800';
        }
        
        // Update system details
        document.getElementById('voltage').textContent = `${data.voltage.toFixed(1)} V`;
        document.getElementById('current').textContent = `${data.current.toFixed(2)} A`;
        document.getElementById('frequency').textContent = `${data.frequency.toFixed(2)} Hz`;
        document.getElementById('temperature').textContent = `${data.temperature.toFixed(1)}°C`;
        document.getElementById('battery').textContent = `${data.battery.toFixed(0)}%`;
        document.getElementById('last-update').textContent = new Date().toLocaleTimeString();
        
        this.previousSolar = data.solar;
        this.previousConsumption = data.consumption;
    }
}

// Main Application
class EnergyMonitoringApp {
    constructor() {
        this.arduino = new ArduinoSimulator();
        this.chartManager = new ChartManager();
        this.uiUpdater = new UIUpdater();
        this.updateInterval = null;
    }

    start() {
        // Initial data load
        this.update();
        
        // Update every 3 seconds (simulating Arduino data stream)
        this.updateInterval = setInterval(() => {
            this.update();
        }, 3000);
    }

    update() {
        // Simulate reading from Arduino
        const data = this.arduino.readData();
        
        // Update charts
        this.chartManager.updateCharts(data);
        
        // Update UI
        this.uiUpdater.update(data);
    }

    stop() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }
}

// Initialize the application when page loads
document.addEventListener('DOMContentLoaded', () => {
    const app = new EnergyMonitoringApp();
    app.start();
    
    // Simulate connection status
    setInterval(() => {
        const statusEl = document.getElementById('connection-status');
        const dotEl = document.querySelector('.status-dot');
        // Randomly simulate connection issues (rarely)
        if (Math.random() > 0.95) {
            statusEl.textContent = 'Reconnecting...';
            dotEl.classList.remove('active');
            setTimeout(() => {
                statusEl.textContent = 'Connected to Arduino';
                dotEl.classList.add('active');
            }, 2000);
        }
    }, 10000);
});


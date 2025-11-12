/*
 * Microgrid Energy Monitoring System - Arduino Code
 * 
 * This example code reads sensor data and sends it via Serial
 * to be displayed on the web dashboard.
 * 
 * Sensors Required:
 * - Voltage sensor (AC voltage divider)
 * - Current sensor (ACS712 or similar)
 * - Temperature sensor (DS18B20 or DHT22)
 * - Solar panel voltage/current sensors
 * 
 * Connect sensors to appropriate analog/digital pins
 */

// Pin definitions (adjust based on your hardware)
const int VOLTAGE_PIN = A0;
const int CURRENT_PIN = A1;
const int TEMP_PIN = A2;
const int SOLAR_VOLTAGE_PIN = A3;
const int SOLAR_CURRENT_PIN = A4;

// Calibration values (adjust based on your sensors)
const float VOLTAGE_CALIBRATION = 0.1;  // Adjust based on voltage divider
const float CURRENT_CALIBRATION = 0.066; // For ACS712 30A sensor
const float TEMP_CALIBRATION = 0.488;    // Adjust based on your sensor

// Update interval (milliseconds)
const unsigned long UPDATE_INTERVAL = 3000; // 3 seconds
unsigned long lastUpdate = 0;

void setup() {
  // Initialize Serial communication
  Serial.begin(9600);
  
  // Wait for serial port to connect (for USB)
  while (!Serial) {
    delay(10);
  }
  
  // Initialize analog pins
  pinMode(VOLTAGE_PIN, INPUT);
  pinMode(CURRENT_PIN, INPUT);
  pinMode(TEMP_PIN, INPUT);
  pinMode(SOLAR_VOLTAGE_PIN, INPUT);
  pinMode(SOLAR_CURRENT_PIN, INPUT);
  
  Serial.println("Microgrid Energy Monitoring System Started");
  Serial.println("Format: solar,consumption,voltage,current,frequency,temperature,battery,health");
}

void loop() {
  if (millis() - lastUpdate >= UPDATE_INTERVAL) {
    // Read sensor values
    float voltage = readVoltage();
    float current = readCurrent();
    float frequency = readFrequency();
    float temperature = readTemperature();
    float solarVoltage = readSolarVoltage();
    float solarCurrent = readSolarCurrent();
    
    // Calculate power values
    float solarGeneration = (solarVoltage * solarCurrent) / 1000.0; // Convert to kW
    float consumption = (voltage * current) / 1000.0; // Convert to kW
    
    // Calculate battery level (example: based on voltage)
    float batteryLevel = calculateBatteryLevel(voltage);
    
    // Calculate system health (example: based on multiple factors)
    float systemHealth = calculateSystemHealth(voltage, frequency, temperature);
    
    // Send data in JSON format
    Serial.print("{");
    Serial.print("\"solar\":");
    Serial.print(solarGeneration, 2);
    Serial.print(",\"consumption\":");
    Serial.print(consumption, 2);
    Serial.print(",\"voltage\":");
    Serial.print(voltage, 1);
    Serial.print(",\"current\":");
    Serial.print(current, 2);
    Serial.print(",\"frequency\":");
    Serial.print(frequency, 2);
    Serial.print(",\"temperature\":");
    Serial.print(temperature, 1);
    Serial.print(",\"battery\":");
    Serial.print(batteryLevel, 0);
    Serial.print(",\"health\":");
    Serial.print(systemHealth, 1);
    Serial.println("}");
    
    lastUpdate = millis();
  }
}

// Read AC voltage (RMS)
float readVoltage() {
  int sensorValue = analogRead(VOLTAGE_PIN);
  float voltage = (sensorValue * 5.0 / 1024.0) / VOLTAGE_CALIBRATION;
  // For AC, you might need to calculate RMS
  return voltage;
}

// Read current (AC RMS)
float readCurrent() {
  int sensorValue = analogRead(CURRENT_PIN);
  float voltage = (sensorValue * 5.0 / 1024.0) - 2.5; // ACS712 offset
  float current = voltage / CURRENT_CALIBRATION;
  return abs(current); // Return absolute value
}

// Read frequency (simplified - use zero-crossing detection for accurate reading)
float readFrequency() {
  // This is a simplified version
  // For accurate frequency measurement, use zero-crossing detection
  return 50.0 + (random(-5, 5) / 10.0); // Simulated: 49.5-50.5 Hz
}

// Read temperature
float readTemperature() {
  int sensorValue = analogRead(TEMP_PIN);
  float voltage = sensorValue * 5.0 / 1024.0;
  float temperature = voltage / TEMP_CALIBRATION;
  return temperature;
}

// Read solar panel voltage
float readSolarVoltage() {
  int sensorValue = analogRead(SOLAR_VOLTAGE_PIN);
  float voltage = (sensorValue * 5.0 / 1024.0) * 10.0; // Adjust multiplier based on divider
  return voltage;
}

// Read solar panel current
float readSolarCurrent() {
  int sensorValue = analogRead(SOLAR_CURRENT_PIN);
  float voltage = (sensorValue * 5.0 / 1024.0) - 2.5;
  float current = voltage / CURRENT_CALIBRATION;
  return abs(current);
}

// Calculate battery level (example: based on voltage)
float calculateBatteryLevel(float voltage) {
  // Adjust these values based on your battery type
  float minVoltage = 20.0;  // Minimum battery voltage
  float maxVoltage = 28.0;   // Maximum battery voltage
  float level = ((voltage - minVoltage) / (maxVoltage - minVoltage)) * 100.0;
  return constrain(level, 0, 100);
}

// Calculate system health based on multiple factors
float calculateSystemHealth(float voltage, float frequency, float temperature) {
  float health = 100.0;
  
  // Voltage check (should be 220-240V)
  if (voltage < 210 || voltage > 250) {
    health -= 10;
  }
  
  // Frequency check (should be 49.5-50.5 Hz)
  if (frequency < 49.0 || frequency > 51.0) {
    health -= 10;
  }
  
  // Temperature check (should be below 50°C)
  if (temperature > 50) {
    health -= (temperature - 50) * 2;
  }
  
  return constrain(health, 0, 100);
}


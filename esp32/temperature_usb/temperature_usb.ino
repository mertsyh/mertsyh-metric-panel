#include <Arduino.h>
#include <Adafruit_BME280.h>
#include <WiFi.h>
#include <Wire.h>
#include <cmath>

constexpr int I2C_SDA = 21;
constexpr int I2C_SCL = 22;
constexpr unsigned long SAMPLE_INTERVAL_MS = 2000;

Adafruit_BME280 sensor;
bool sensorReady = false;

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_OFF);

  if (!Wire.setPins(I2C_SDA, I2C_SCL) || !Wire.begin()) {
    Serial.println("I2C initialization failed. Check I2C_SDA and I2C_SCL.");
    return;
  }

  sensorReady = sensor.begin(0x76, &Wire) || sensor.begin(0x77, &Wire);
  if (!sensorReady) {
    Serial.println("BME280 not found. Check power and I2C wiring.");
    return;
  }

  sensor.setSampling(Adafruit_BME280::MODE_FORCED,
                     Adafruit_BME280::SAMPLING_X1,
                     Adafruit_BME280::SAMPLING_NONE,
                     Adafruit_BME280::SAMPLING_NONE);
}

void loop() {
  if (sensorReady && sensor.takeForcedMeasurement()) {
    const float temperatureC = sensor.readTemperature();
    if (std::isfinite(temperatureC)) {
      Serial.printf("temp_c=%.2f\n", temperatureC);
    }
  }
  delay(SAMPLE_INTERVAL_MS);
}

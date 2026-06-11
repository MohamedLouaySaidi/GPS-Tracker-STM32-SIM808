# IoT GPS Tracker with Live Web Map & SMS Fallback

This repository contains a complete end-to-end Internet of Things (IoT) solution for tracking GPS coordinates using an STM32 microcontroller and a GSM/GPRS module (like SIM808/SIM900). It features real-time location mapping on a live web interface and offline SMS location tracking.

## System Architecture

The project is divided into two main components:

1. **STM32 Embedded Firmware (`GPS_Tracker/`)**: Written in C using the HAL library. It reads GPS coordinates and transmits them over a TCP/IP connection via GPRS. It also actively listens for SMS and Phone calls to return emergency location replies.
2. **Node.js Tracking Server (`GPS-Tracker Server/`)**: A backend TCP & HTTP server that listens for coordinates from the STM32 and broadcasts them to a frontend web application in real-time using Server-Sent Events (SSE).

## Features

- **Live Tracking**: Pushes real-time coordinates over a TCP connection using GPRS.
- **Web Dashboard**: An interactive map built with Leaflet.js and OpenStreetMap that automatically updates the tracker's location.
- **SMS Location Query**: Send an SMS containing the text **"Location?"** to the tracker, and it will reply with a Google Maps link.
- **Call-to-Locate**: Calling the SIM module triggers it to hang up and immediately text back its current GPS coordinates.

## Hardware Requirements

- **STM32 Microcontroller:** (Configured for STM32F407)
- **GSM/GPS Module:** SIM808, SIM900, or compatible module connected via UART.
- **Connectivity:** An active SIM card with SMS and GPRS data plans.

## Software Stack

- **Embedded:** C, STM32 HAL Library, Keil uVision (MDK-ARM).
- **Backend:** Node.js, Express, `net` (native TCP server).
- **Frontend:** HTML, JavaScript, Leaflet.js Maps, Server-Sent Events (SSE).

## Getting Started

### 1. Backend Server Setup

1. Navigate to the server directory:
   ```bash
   cd "GPS-Tracker Server"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the server:
   ```bash
   node index.js
   ```
   By default, the HTTP page runs on port `3000` (http://localhost:3000) and the Tracker TCP server listens on port `4000`.

### 2. Embedded Setup

1. Open the Keil project located at `GPS_Tracker/GPS_Tracker+SMS/MDK-ARM/GPS_Tracker+SMS.uvprojx`.
2. Open `main.c` and configure your GPRS & Server settings:
   - Make sure your APN settings are correct (`AT+CSTT`).
   - Update `gprs_send_coordinates("YOUR_SERVER_IP", "YOUR_PORT", ...)` with your server's public IP address (or Ngrok domain) and Port.
3. Compile and flash the firmware onto the STM32 board.
4. Power up both the STM32 and the GSM module.

## How It Works

1. Upon startup, the STM32 configures the GSM module for Text Mode (SMS) and Powers on the GPS.
2. It dials out a GPRS connection using the provided APN.
3. Every 10 seconds, the microcontroller reads the GPS payload, packages the coordinates as a JSON string (`{"latitude":"...","longitude":"..."}`), and sends it to the central Node.js server via TCP.
4. The Node.js application receives the JSON over the TCP socket and emits it to all connected browsers (`index.html`) using SSE.
5. The map marker smoothly changes location based on the newly received coordinates.

"""Expose ESP32 temperature samples to a local Grafana server."""

import argparse
from collections import deque
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
from threading import Event, Lock, Thread
from urllib.parse import urlsplit

import serial


def read_sensor(port, readings, lock, stop):
    while not stop.is_set():
        connection = serial.Serial(baudrate=115200, timeout=1)
        connection.port = port
        connection.dtr = False
        connection.rts = False
        try:
            with connection:
                print(f"Reading ESP32 on {port} at 115200 baud", flush=True)
                while not stop.is_set():
                    line = connection.readline(128).decode('ascii', errors='ignore').strip()
                    if not line.startswith('temp_c='):
                        continue
                    try:
                        temperature = float(line.removeprefix('temp_c='))
                    except ValueError:
                        continue
                    if math.isfinite(temperature):
                        with lock:
                            readings.append({
                                'time': datetime.now(timezone.utc).isoformat(timespec='milliseconds'),
                                'temp_c': temperature,
                            })
        except serial.SerialException as error:
            print(f"{port}: {error}. Retrying in 2 seconds.", flush=True)
            stop.wait(2)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', default='COM9', help='ESP32 serial port')
    parser.add_argument('--bind', default='127.0.0.1', help='HTTP listener address')
    parser.add_argument('--http-port', type=int, default=8765)
    args = parser.parse_args()
    readings = deque(maxlen=1800)
    lock = Lock()
    stop = Event()

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if urlsplit(self.path).path != '/readings':
                self.send_error(404)
                return
            with lock:
                payload = json.dumps(list(readings), allow_nan=False).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(payload)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(payload)

        def log_message(self, *_args):
            pass

    with ThreadingHTTPServer((args.bind, args.http_port), Handler) as server:
        reader = Thread(target=read_sensor, args=(args.port, readings, lock, stop), daemon=True)
        reader.start()
        print(f"Readings: http://{args.bind}:{args.http_port}/readings", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            stop.set()
            reader.join(timeout=2)


if __name__ == '__main__':
    main()

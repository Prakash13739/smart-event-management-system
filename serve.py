import http.server
import socketserver
import os

PORT = 8000
DIRECTORY = "frontend"

if __name__ == "__main__":
    # Change directory to the frontend folder
    base_dir = os.path.dirname(os.path.abspath(__file__))
    frontend_dir = os.path.join(base_dir, DIRECTORY)
    os.chdir(frontend_dir)
    
    Handler = http.server.SimpleHTTPRequestHandler
    
    # Configure socket to allow instant port reuse
    socketserver.TCPServer.allow_reuse_address = True
    
    print(f"Starting server at http://localhost:{PORT}")
    print(f"Serving files from: {frontend_dir}")
    print("Press Ctrl+C to stop the server.")
    
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server.")

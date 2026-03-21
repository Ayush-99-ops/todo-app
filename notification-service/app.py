from flask import Flask, request, jsonify
import datetime

app = Flask(__name__)

@app.route('/send', methods=['POST'])
def send_notification():
    data = request.json
    message = data.get('message', 'No message provided')
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Simulate sending an email by logging to standard output
    print(f"[{timestamp}] [EMAIL SENT] -> {message}", flush=True)
    
    return jsonify({"status": "success", "info": "Notification logged."}), 200

if __name__ == '__main__':
    # Listen on all interfaces on port 5000
    app.run(host='0.0.0.0', port=5000)

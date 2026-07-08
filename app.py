from flask import Flask, render_template, jsonify, request
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import re
from utils.dns_lookup import get_dns_records
from utils.whois_lookup import get_whois_data
from utils.ssl_checker import get_ssl_info
import requests
import os

app = Flask(__name__)

# Security: Rate Limiting
limiter = Limiter(get_remote_address, app=app, default_limits=["200 per day", "50 per hour"])

def is_valid_domain(domain):
    pattern = re.compile(r'^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$')
    return bool(pattern.match(domain.lower()))

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/analyze', methods=['POST'])
@limiter.limit("10 per minute")
def analyze():
    domain = request.json.get('domain', '').strip().lower()
    
    if not domain or not is_valid_domain(domain):
        return jsonify({"error": "Invalid domain format"}), 400

    # GeoIP & IP Info
    try:
        ip_info = requests.get(f"http://ip-api.com/json/{domain}", timeout=5).json()
    except:
        ip_info = {}

    results = {
        "whois": get_whois_data(domain),
        "dns": get_dns_records(domain),
        "ssl": get_ssl_info(domain),
        "geoip": ip_info
    }
    
    return jsonify(results)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
import ssl
import socket
from datetime import datetime

def get_ssl_info(domain):
    try:
        context = ssl.create_default_context()
        with socket.create_connection((domain, 443), timeout=5) as sock:
            with context.wrap_socket(sock, server_hostname=domain) as ssock:
                cert = ssock.getpeercert()
                
                exp_date = datetime.strptime(cert['notAfter'], "%b %d %H:%M:%S %Y %Z")
                remaining = (exp_date - datetime.utcnow()).days
                
                return {
                    "issuer": dict(x[0] for x in cert['issuer'])['organizationName'],
                    "expiry": cert['notAfter'],
                    "days_remaining": remaining,
                    "status": "Valid" if remaining > 0 else "Expired"
                }
    except:
        return {"status": "No SSL/Error"}
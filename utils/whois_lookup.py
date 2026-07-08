import whois
from datetime import datetime

def get_whois_data(domain):
    try:
        w = whois.whois(domain)
        # Helper to handle list or single date
        def format_date(d):
            if isinstance(d, list): d = d[0]
            return d.strftime("%Y-%m-%d %H:%M:%S") if isinstance(d, datetime) else str(d)

        return {
            "domain_name": w.domain_name,
            "registrar": w.registrar,
            "creation_date": format_date(w.creation_date),
            "expiration_date": format_date(w.expiration_date),
            "updated_date": format_date(w.updated_date),
            "status": w.status[0] if isinstance(w.status, list) else w.status,
            "name_servers": w.name_servers,
            "country": w.country,
            "org": w.org
        }
    except Exception as e:
        return {"error": str(e)}
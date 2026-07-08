import dns.resolver

def get_dns_records(domain):
    records = {}
    types = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME', 'SOA']
    for r_type in types:
        try:
            answers = dns.resolver.resolve(domain, r_type)
            records[r_type] = [str(rdata) for rdata in answers]
        except Exception:
            records[r_type] = []
    return records
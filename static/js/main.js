let currentData = null;

document.getElementById('searchBtn').addEventListener('click', analyzeDomain);
document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
});

async function analyzeDomain() {
    const domain = document.getElementById('domainInput').value.trim();
    const errorMsg = document.getElementById('errorMsg');
    
    if (!domain) return;

    // UI Reset
    errorMsg.style.display = 'none';
    document.getElementById('loading').style.display = 'block';
    document.getElementById('results').style.display = 'none';

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ domain })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Server Error');

        currentData = data;
        renderResults(data);
    } catch (err) {
        errorMsg.innerText = err.message;
        errorMsg.style.display = 'block';
    } finally {
        document.getElementById('loading').style.display = 'none';
    }
}

function renderResults(data) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.style.display = 'block';

    // WHOIS Rendering
    const w = data.whois;
    document.getElementById('whoisContent').innerHTML = `
        <table class="table table-borderless text-white">
            <tr><td><small class="text-muted">Registrar</small></td><td>${w.registrar || 'N/A'}</td></tr>
            <tr><td><small class="text-muted">Registered</small></td><td>${w.creation_date || 'N/A'}</td></tr>
            <tr><td><small class="text-muted">Expires</small></td><td>${w.expiration_date || 'N/A'}</td></tr>
            <tr><td><small class="text-muted">Organization</small></td><td>${w.org || 'N/A'}</td></tr>
        </table>
    `;

    // Security & GeoIP
    const s = data.ssl;
    const g = data.geoip;
    document.getElementById('securityContent').innerHTML = `
        <div class="mb-3">
            <span class="status-badge ${s.status === 'Valid' ? 'bg-success' : 'bg-danger'}">${s.status} SSL</span>
            <span class="status-badge bg-primary ms-2">${g.isp || 'Hosting Unknown'}</span>
        </div>
        <p><i class="fas fa-map-marker-alt me-2"></i>Location: ${g.city || 'N/A'}, ${g.country || 'N/A'}</p>
        <p><i class="fas fa-server me-2"></i>IP Address: ${g.query || 'N/A'}</p>
        <p><i class="fas fa-clock me-2"></i>SSL Expires in: ${s.days_remaining || 0} days</p>
    `;

    // DNS Records
    let dnsHtml = '';
    for (const [type, recs] of Object.entries(data.dns)) {
        if (recs.length > 0) {
            dnsHtml += `
                <div class="col-md-4 mb-3">
                    <div class="p-3 border border-secondary rounded">
                        <h6 class="text-info">${type}</h6>
                        <div class="small text-truncate">${recs.join('<br>')}</div>
                    </div>
                </div>
            `;
        }
    }
    document.getElementById('dnsContent').innerHTML = dnsHtml || 'No records found';
}

function exportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "intelligence_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

function copyToClipboard() {
    navigator.clipboard.writeText(JSON.stringify(currentData, null, 2));
    alert("Results copied to clipboard!");
}
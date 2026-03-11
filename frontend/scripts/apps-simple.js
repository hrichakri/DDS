let selectedApps = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadUserApps();
    renderAppsGrid();
});

async function loadUserApps() {
    try {
        const response = await fetch(API.USER.PROFILE, {
            headers: {'Authorization': `Bearer ${getAuthToken() || ''}`}
        });
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                selectedApps = data.user.protectedApps || [];
            }
        }
    } catch (error) {}
    updateSelectedCount();
}

function renderAppsGrid() {
    const grid = document.getElementById('appsGrid');
    grid.innerHTML = AVAILABLE_APPS.map(app => {
        const isChecked = selectedApps.includes(app.id);
        return `
            <div>
                <input type="checkbox" id="app-${app.id}" class="app-checkbox" value="${app.id}" ${isChecked ? 'checked' : ''} onchange="toggleApp('${app.id}')">
                <label for="app-${app.id}" class="app-label">
                    <span class="app-icon">${app.icon}</span>
                    <span class="app-name">${app.name}</span>
                </label>
            </div>
        `;
    }).join('');
}

function toggleApp(appId) {
    const index = selectedApps.indexOf(appId);
    if (index > -1) {
        selectedApps.splice(index, 1);
    } else {
        selectedApps.push(appId);
    }
    updateSelectedCount();
}

function updateSelectedCount() {
    document.getElementById('selectedCount').textContent = selectedApps.length;
}

async function saveProtectedApps() {
    if (selectedApps.length === 0) {
        alert('Please select at least one app');
        return;
    }
    
    localStorage.setItem('dds_protected_apps', JSON.stringify(selectedApps));
    
    try {
        const response = await fetch(API.USER.PROTECTED_APPS, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken() || ''}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({apps: selectedApps})
        });
        
        if (response.ok) {
            alert('✅ Protected apps updated!');
        } else {
            alert('✅ Apps saved locally!');
        }
    } catch (error) {
        alert('✅ Apps saved locally!');
    }
    
    window.location.href = 'dashboard.html';
}

let selectedApps = [];
let isFirstTime = false;

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }
    
    // Check if first time setup
    const urlParams = new URLSearchParams(window.location.search);
    isFirstTime = urlParams.get('firstTime') === 'true';
    
    if (isFirstTime) {
        document.querySelector('.dashboard-title').textContent = 'Welcome! Select Apps to Protect';
        document.querySelector('.dashboard-subtitle').textContent = 'Choose at least one app to continue';
        
        // Hide sidebar navigation for first time
        const sidebarLinks = document.querySelectorAll('.sidebar-menu-link');
        sidebarLinks.forEach(link => {
            if (!link.href.includes('apps.html')) {
                link.style.pointerEvents = 'none';
                link.style.opacity = '0.5';
            }
        });
    }
    
    await loadUserApps();
    renderAppsGrid();
});

async function loadUserApps() {
    try {
        const response = await fetch(API.USER.PROFILE, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            selectedApps = data.user.protectedApps || [];
            updateSelectedCount();
        }
    } catch (error) {
        console.error('Failed to load apps:', error);
    }
}

function renderAppsGrid() {
    const grid = document.getElementById('appsGrid');
    
    grid.innerHTML = AVAILABLE_APPS.map(app => {
        const isChecked = selectedApps.includes(app.id);
        return `
            <div>
                <input type="checkbox" 
                       id="app-${app.id}" 
                       class="app-checkbox" 
                       value="${app.id}"
                       ${isChecked ? 'checked' : ''}
                       onchange="toggleApp('${app.id}')">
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
        showAlert('Please select at least one app to protect', 'error');
        return;
    }
    
    try {
        // Save to backend
        const response = await fetch(API.USER.PROTECTED_APPS, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ apps: selectedApps })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Activate real protection for each app
            showAlert('Activating protection...', 'info');
            
            for (const appId of selectedApps) {
                const app = AVAILABLE_APPS.find(a => a.id === appId);
                if (app) {
                    const result = await protectionManager.protectApp(app.name);
                    if (result.success) {
                        console.log(`✅ ${app.name} protected`);
                    }
                }
            }
            
            showAlert(`🛡️ ${selectedApps.length} apps are now protected!`, 'success');
            
            if (isFirstTime) {
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1500);
            }
        } else {
            showAlert(data.message || 'Failed to update apps', 'error');
        }
    } catch (error) {
        showAlert('Failed to update apps', 'error');
    }
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '0';
    alertDiv.style.minWidth = '300px';
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

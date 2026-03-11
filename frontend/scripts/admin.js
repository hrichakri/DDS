// Admin Panel JavaScript

// Check if admin is logged in
function checkAdminAuth() {
    const token = localStorage.getItem('admin_token');

    if (!token) {
        showAdminLogin();
        return false;
    }

    return true;
}

// Show admin login
function showAdminLogin() {
    document.body.innerHTML = `
        <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #4F46E5 0%, #8B5CF6 100%);">
            <div style="background: white; padding: 40px; border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); max-width: 400px; width: 100%;">
                <h1 style="text-align: center; margin-bottom: 10px; background: linear-gradient(135deg, #4F46E5 0%, #8B5CF6 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">🛡️ DDS Admin</h1>
                <p style="text-align: center; color: #6B7280; margin-bottom: 30px;">Login to access admin panel</p>
                <form onsubmit="handleAdminLogin(event)">
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #111827;">Email</label>
                        <input type="email" id="adminEmail" placeholder="admin@dds.com" required style="width: 100%; padding: 12px; border: 2px solid #E5E7EB; border-radius: 10px; font-size: 15px;">
                    </div>
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #111827;">Password</label>
                        <input type="password" id="adminPassword" placeholder="Enter password" required style="width: 100%; padding: 12px; border: 2px solid #E5E7EB; border-radius: 10px; font-size: 15px;">
                    </div>
                    <button type="submit" style="width: 100%; padding: 14px; background: linear-gradient(135deg, #4F46E5 0%, #8B5CF6 100%); color: white; border: none; border-radius: 10px; font-size: 16px; font-weight: 700; cursor: pointer;">Login</button>
                </form>
            </div>
        </div>
    `;
}

// Handle admin login
async function handleAdminLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    
    try {
        const response = await fetch('http://localhost:5000/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            alert(data.message || 'Login failed');
            return;
        }
        
        localStorage.setItem('admin_token', data.token);

// go to dashboard section
window.location.href = "admin.html#dashboard";
        
    } catch (error) {
        console.error('Admin login error:', error);
        alert('Login failed. Please try again.');
    }
}

// Logout
function logout() {
    localStorage.removeItem('admin_token');
    location.reload();
}

// Load dashboard data
async function loadDashboard() {
    const token = localStorage.getItem('admin_token');
    
    try {
        const response = await fetch('http://localhost:5000/api/admin/stats', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        
        if (!data.success) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('admin_token');
                location.reload();
            }
            return;
        }
        
        document.getElementById('totalUsers').textContent = data.stats.totalUsers;
        document.getElementById('totalLogins').textContent = data.stats.totalLogins;
        document.getElementById('attackAttempts').textContent = data.stats.attackAttempts;
        document.getElementById('totalFeedback').textContent = data.stats.totalFeedback || 0;
        
        // Load security events stats
        loadSecurityStats();
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

// Load users
async function loadUsers() {
    const token = localStorage.getItem('admin_token');
    
    try {
        const response = await fetch('http://localhost:5000/api/admin/users', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await response.json();
        
        if (!data.success) {
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('admin_token');
                location.reload();
            }
            return;
        }
        
        allUsers = data.users;
        const tbody = document.getElementById('usersTableBody');
        if (data.users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #6B7280;">No users yet</td></tr>';
            return;
        }
        
        tbody.innerHTML = data.users.map(user => `
            <tr>
                <td>${user.userId}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phone}</td>
                <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                <td><span style="padding: 4px 12px; background: ${user.accountFrozen ? '#FEE2E2' : '#D1FAE5'}; color: ${user.accountFrozen ? '#991B1B' : '#065F46'}; border-radius: 12px; font-size: 12px; font-weight: 600;">${user.accountFrozen ? 'Frozen' : 'Active'}</span></td>
                <td><button onclick="viewUser('${user.userId}')" style="padding: 6px 12px; background: #4F46E5; color: white; border: none; border-radius: 6px; cursor: pointer;">View</button></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

// Load reports
async function loadReports() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('http://localhost:5000/api/admin/reports', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        const tbody = document.getElementById('reportsTableBody');
        if (!data.reports || data.reports.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #6B7280;">No reports yet</td></tr>';
        }
    } catch (error) {
        console.error('Failed to load reports:', error);
    }
}

// Load feedback
async function loadFeedback() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('http://localhost:5000/api/admin/feedback', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        const grid = document.getElementById('feedbackGrid');
        if (!data.feedback || data.feedback.length === 0) {
            grid.innerHTML = '<p style="text-align: center; padding: 40px; color: #6B7280;">No feedback yet</p>';
        }
    } catch (error) {
        console.error('Failed to load feedback:', error);
    }
}

// Load attack logs
async function loadAttacks() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('http://localhost:5000/api/admin/attacks', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        const tbody = document.getElementById('attacksTableBody');
        
        if (!data.attacks || data.attacks.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #6B7280;">No attacks detected</td></tr>';
            return;
        }
        
        tbody.innerHTML = data.attacks.map(attack => `
            <tr>
                <td>${attack.time}</td>
                <td>${attack.userId}</td>
                <td>${attack.type}</td>
                <td>${attack.ipAddress}</td>
                <td>${attack.device}</td>
                <td><span style="padding: 4px 12px; background: ${attack.severity === 'High' ? '#FEE2E2' : '#FEF3C7'}; color: ${attack.severity === 'High' ? '#991B1B' : '#92400E'}; border-radius: 12px; font-size: 12px; font-weight: 600;">${attack.severity}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Failed to load attacks:', error);
    }
}

// Show section
function showSection(section) {
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.admin-nav-link').forEach(l => l.classList.remove('active'));
    
    document.getElementById(section + '-section').classList.add('active');
    event.target.classList.add('active');
    
    // Load data based on section
    if (section === 'dashboard') loadDashboard();
    else if (section === 'users') loadUsers();
    else if (section === 'reports') loadReports();
    else if (section === 'feedback') loadFeedback();
    else if (section === 'attacks') loadAttacks();
    else if (section === 'security') loadSecurityEvents();
}

// Refresh data
function refreshData() {
    loadDashboard();
    const activeSection = document.querySelector('.admin-section.active');
    if (activeSection) {
        const sectionId = activeSection.id.replace('-section', '');
        if (sectionId === 'users') loadUsers();
        else if (sectionId === 'reports') loadReports();
        else if (sectionId === 'feedback') loadFeedback();
        else if (sectionId === 'attacks') loadAttacks();
    }
    
    const btn = event.target;
    btn.textContent = '✅ Refreshed!';
    setTimeout(() => {
        btn.textContent = '🔄 Refresh';
    }, 2000);
}

// Export functions
async function exportUsers() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('http://localhost:5000/api/admin/users', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.success && data.users.length > 0) {
            let csv = 'User ID,Name,Email,Phone,Created At,Status\n';
            data.users.forEach(user => {
                csv += `${user.userId},${user.name},${user.email},${user.phone},${new Date(user.createdAt).toLocaleDateString()},${user.accountFrozen ? 'Frozen' : 'Active'}\n`;
            });
            
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `users_${Date.now()}.csv`;
            a.click();
            alert('✅ Users exported successfully!');
        } else {
            alert('No users to export');
        }
    } catch (error) {
        console.error('Export error:', error);
        alert('❌ Export failed');
    }
}

function exportReports() {
    alert('📥 No reports available to export');
}

function exportFeedback() {
    alert('📥 No feedback available to export');
}

async function exportAttacks() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('http://localhost:5000/api/admin/attacks', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.success && data.attacks.length > 0) {
            let csv = 'Time,User ID,Type,IP Address,Device,Severity\n';
            data.attacks.forEach(attack => {
                csv += `${attack.time},${attack.userId},${attack.type},${attack.ipAddress},${attack.device},${attack.severity}\n`;
            });
            
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `attacks_${Date.now()}.csv`;
            a.click();
            alert('✅ Attack logs exported successfully!');
        } else {
            alert('No attack logs to export');
        }
    } catch (error) {
        console.error('Export error:', error);
        alert('❌ Export failed');
    }
}

let allUsers = [];

function searchUsers(query) {
    const tbody = document.getElementById('usersTableBody');
    const filtered = allUsers.filter(user => 
        user.userId.toLowerCase().includes(query.toLowerCase()) ||
        user.name.toLowerCase().includes(query.toLowerCase()) ||
        user.email.toLowerCase().includes(query.toLowerCase()) ||
        user.phone.includes(query)
    );
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #6B7280;">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(user => `
        <tr>
            <td>${user.userId}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${new Date(user.createdAt).toLocaleDateString()}</td>
            <td><span style="padding: 4px 12px; background: ${user.accountFrozen ? '#FEE2E2' : '#D1FAE5'}; color: ${user.accountFrozen ? '#991B1B' : '#065F46'}; border-radius: 12px; font-size: 12px; font-weight: 600;">${user.accountFrozen ? 'Frozen' : 'Active'}</span></td>
            <td><button onclick="viewUser('${user.userId}')" style="padding: 6px 12px; background: #4F46E5; color: white; border: none; border-radius: 6px; cursor: pointer;">View</button></td>
        </tr>
    `).join('');
}

async function viewUser(userId) {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.success) {
            const user = data.user;
            alert(`User Details:\n\nUser ID: ${user.userId}\nName: ${user.name}\nEmail: ${user.email}\nPhone: ${user.phone}\nCreated: ${new Date(user.createdAt).toLocaleString()}\nLast Login: ${user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}\nStatus: ${user.accountFrozen ? 'Frozen' : 'Active'}\nProtected Apps: ${user.protectedApps.length}`);
        } else {
            alert('User not found');
        }
    } catch (error) {
        console.error('View user error:', error);
        alert('Failed to load user details');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {

    const isLoggedIn = checkAdminAuth();
    if (!isLoggedIn) return;

    await loadDashboard();
    await loadUsers();
    await loadAttacks();

    setInterval(loadDashboard, 30000);
});

// Load security events stats
async function loadSecurityStats() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('/api/admin/security-stats', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('securityEvents').textContent = data.stats.totalEvents;
        }
    } catch (error) {
        console.error('Failed to load security stats:', error);
    }
}

// Load security events
async function loadSecurityEvents() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('/api/admin/security-events', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (!data.success) {
            console.error('Failed to load security events');
            return;
        }
        
        const tbody = document.getElementById('securityEventsTableBody');
        
        if (!data.events || data.events.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #6B7280;">No security events yet</td></tr>';
            return;
        }
        
        tbody.innerHTML = data.events.map(event => {
            const eventTime = new Date(event.timestamp).toLocaleString();
            const eventTypeColor = {
                'EMERGENCY_LOCK': '#DC2626',
                'THREAT_DETECTED': '#F59E0B', 
                'SIMULATED_ATTACK': '#8B5CF6'
            }[event.eventType] || '#6B7280';
            
            let details = '';
            if (event.eventType === 'EMERGENCY_LOCK') {
                details = `Sessions killed: ${event.data.sessionsKilled || 'N/A'}`;
            } else if (event.eventType === 'THREAT_DETECTED') {
                details = `Threat level: ${event.data.threatLevel || 'Unknown'}`;
            } else if (event.eventType === 'SIMULATED_ATTACK') {
                details = `Attack type: ${event.data.threatType || 'Simulated'}`;
            }
            
            return `
                <tr>
                    <td>${eventTime}</td>
                    <td><span style="padding: 4px 8px; background: ${eventTypeColor}20; color: ${eventTypeColor}; border-radius: 6px; font-size: 12px; font-weight: 600;">${event.eventType.replace('_', ' ')}</span></td>
                    <td>${event.data.userId || 'Unknown'}</td>
                    <td>${event.data.userName || 'Unknown'}</td>
                    <td>${details}</td>
                    <td><span style="padding: 4px 8px; background: #10B981; color: white; border-radius: 6px; font-size: 12px;">Logged</span></td>
                </tr>
            `;
        }).join('');
        
    } catch (error) {
        console.error('Failed to load security events:', error);
        const tbody = document.getElementById('securityEventsTableBody');
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #EF4444;">Failed to load security events</td></tr>';
    }
}

// Filter security events
function filterSecurityEvents() {
    loadSecurityEvents();
}

// Export security events
async function exportSecurityEvents() {
    const token = localStorage.getItem('admin_token');
    try {
        const response = await fetch('/api/admin/security-events', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (data.success && data.events.length > 0) {
            let csv = 'Time,Event Type,User ID,User Name,Details\n';
            data.events.forEach(event => {
                const eventTime = new Date(event.timestamp).toLocaleString();
                let details = '';
                if (event.eventType === 'EMERGENCY_LOCK') {
                    details = `Sessions killed: ${event.data.sessionsKilled || 'N/A'}`;
                } else if (event.eventType === 'THREAT_DETECTED') {
                    details = `Threat level: ${event.data.threatLevel || 'Unknown'}`;
                } else if (event.eventType === 'SIMULATED_ATTACK') {
                    details = `Attack type: ${event.data.threatType || 'Simulated'}`;
                }
                
                csv += `"${eventTime}","${event.eventType}","${event.data.userId || 'Unknown'}","${event.data.userName || 'Unknown'}","${details}"\n`;
            });
            
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `security_events_${Date.now()}.csv`;
            a.click();
            alert('✅ Security events exported successfully!');
        } else {
            alert('No security events to export');
        }
    } catch (error) {
        console.error('Export error:', error);
        alert('❌ Export failed');
    }
}

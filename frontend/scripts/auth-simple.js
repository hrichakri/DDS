// SIMPLE AUTH - NO OTP

function showAuthModal(type) {
  const modal = document.getElementById('authModal');
  const container = document.getElementById('authFormContainer');
  
  if (type === 'register') {
    container.innerHTML = `
      <h2>Create Account</h2>
      <form onsubmit="handleSimpleRegister(event)">
        <input type="text" id="regName" placeholder="Full Name" required>
        <input type="email" id="regEmail" placeholder="Email" required>
        <input type="tel" id="regPhone" placeholder="Phone" required>
        <input type="password" id="regPassword" placeholder="Password" required>
        <button type="submit">Sign Up</button>
      </form>
      <p>Have account? <a href="#" onclick="showAuthModal('login')">Login</a></p>
    `;
  } else {
    container.innerHTML = `
      <h2>Login</h2>
      <form onsubmit="handleSimpleLogin(event)">
        <input type="email" id="loginEmail" placeholder="Email" required>
        <input type="password" id="loginPassword" placeholder="Password" required>
        <button type="submit">Login</button>
      </form>
      <p>No account? <a href="#" onclick="showAuthModal('register')">Sign Up</a></p>
    `;
  }
  
  modal.style.display = 'block';
}

function closeAuthModal() {
  document.getElementById('authModal').style.display = 'none';
}

async function handleSimpleRegister(e) {
  e.preventDefault();
  
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const phone = document.getElementById('regPhone').value;
  const password = document.getElementById('regPassword').value;
  
  console.log('Register attempt:', email);
  
  try {
    const response = await fetch('http://localhost:5000/api/auth/simple-register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password })
    });
    
    console.log('Response status:', response.status);
    const result = await response.json();
    console.log('Result:', result);
    
    if (result.success) {
      localStorage.setItem('dds_token', result.token);
      localStorage.setItem('dds_user', JSON.stringify(result.user));
      closeAuthModal();
      alert('✅ Account created!');
      window.location.href = 'apps.html?firstTime=true';
    } else {
      alert('❌ ' + (result.message || 'Registration failed'));
    }
  } catch (error) {
    console.error('Register error:', error);
    alert('❌ Server error. Check console.');
  }
}

async function handleSimpleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  console.log('Login attempt:', email);
  
  try {
    const response = await fetch('http://localhost:5000/api/auth/simple-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    console.log('Response status:', response.status);
    const result = await response.json();
    console.log('Result:', result);
    
    if (result.success) {
      localStorage.setItem('dds_token', result.token);
      localStorage.setItem('dds_user', JSON.stringify(result.user));
      closeAuthModal();
      alert('✅ Login successful!');
      
      if (result.user.appsConfigured) {
        window.location.href = 'dashboard.html';
      } else {
        window.location.href = 'apps.html?firstTime=true';
      }
    } else {
      alert('❌ ' + (result.message || 'Login failed'));
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('❌ Server error. Check console.');
  }
}

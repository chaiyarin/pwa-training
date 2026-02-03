// ตรวจสอบว่า Browser รองรับ Service Worker ไหม
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW Registered successfully:', registration.scope);
                // Fetch users after service worker is registered
                fetchAndDisplayUsers();
            })
            .catch(error => {
                console.log('SW Registration failed:', error);
                // Try to fetch users even if SW registration fails
                fetchAndDisplayUsers();
            });
    });
} else {
    // If service worker not supported, still fetch users
    window.addEventListener('load', fetchAndDisplayUsers);
}

// Fetch users from API and display them
function fetchAndDisplayUsers() {
    const API_URL = 'http://localhost:5051/api/v1/user';
    const usersContainer = document.getElementById('users-container');
    
    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(users => {
            // Clear loading message
            usersContainer.innerHTML = '';
            usersContainer.classList.remove('loading');
            
            // Loop through users and create cards
            for (let i = 0; i < users.length; i++) {
                const user = users[i];
                
                // Create user card
                const userCard = document.createElement('div');
                userCard.className = 'user-card';
                
                // Create profile image
                const profileImg = document.createElement('img');
                profileImg.src = user.profileUrl;
                profileImg.alt = `${user.firstName} ${user.lastName}`;
                profileImg.className = 'profile-img';
                
                // Create user name
                const userName = document.createElement('div');
                userName.className = 'user-name';
                userName.textContent = `${user.firstName} ${user.lastName}`;
                
                // Append elements to card
                userCard.appendChild(profileImg);
                userCard.appendChild(userName);
                
                // Append card to container
                usersContainer.appendChild(userCard);
            }
            
            console.log('Users loaded:', users.length);
        })
        .catch(error => {
            console.error('Error fetching users:', error);
            usersContainer.innerHTML = '<p style="color: red;">Error loading users. Please make sure the API server is running.</p>';
        });
}
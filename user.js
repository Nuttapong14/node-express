// Global variable to store users
let users = [];

// Toastify utility functions
function showToast(message, type = 'info', duration = 3000) {
    const colors = {
        success: {
            background: 'linear-gradient(to right, #00b09b, #96c93d)',
            text: '#ffffff'
        },
        error: {
            background: 'linear-gradient(to right, #ff5f6d, #ffc371)', 
            text: '#ffffff'
        },
        info: {
            background: 'linear-gradient(to right, #667eea, #764ba2)',
            text: '#ffffff'
        },
        warning: {
            background: 'linear-gradient(to right, #f093fb, #f5576c)',
            text: '#ffffff'
        }
    };

    Toastify({
        text: message,
        duration: duration,
        gravity: "top",
        position: "right",
        style: {
            background: colors[type].background,
            color: colors[type].text,
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: "500",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
        },
        onClick: function(){}
    }).showToast();
}

function showSuccessToast(message) {
    showToast(message, 'success', 4000);
}

function showErrorToast(message) {
    showToast(message, 'error', 5000);
}

function showInfoToast(message) {
    showToast(message, 'info', 3000);
}

function showWarningToast(message) {
    showToast(message, 'warning', 4000);
}

// Frontend validation functions
function validateUserData(userData) {
    const errors = [];
    
    // Required fields validation
    if (!userData.firstname || userData.firstname.trim() === '') {
        errors.push('First name is required');
    }
    
    if (!userData.lastname || userData.lastname.trim() === '') {
        errors.push('Last name is required');
    }
    
    if (!userData.age || isNaN(userData.age) || userData.age <= 0) {
        errors.push('Age must be a positive number');
    }
    
    if (!userData.gender || userData.gender.trim() === '') {
        errors.push('Gender is required');
    }
    
    // String length validations
    if (userData.firstname && userData.firstname.length > 50) {
        errors.push('First name must be less than 50 characters');
    }
    
    if (userData.lastname && userData.lastname.length > 50) {
        errors.push('Last name must be less than 50 characters');
    }
    
    if (userData.description && userData.description.length > 500) {
        errors.push('Description must be less than 500 characters');
    }
    
    // Gender validation
    const validGenders = ['male', 'female', 'other', 'prefer_not_to_say'];
    if (userData.gender && !validGenders.includes(userData.gender.toLowerCase())) {
        errors.push('Gender must be one of: male, female, other, prefer not to say');
    }
    
    // Age range validation
    if (userData.age && (userData.age < 1 || userData.age > 150)) {
        errors.push('Age must be between 1 and 150');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Load users when page loads
async function loadUsers() {
    try {
        console.log('Loading users...');
        const response = await axios.get('http://localhost:3000/users');
        users = response.data;
        displayUsers(users);
        updateUserCount(users.length);
        
        if (users.length === 0) {
            showInfoToast('No users found. Click "Add New User" to create your first user.');
        } else {
            showInfoToast(`Loaded ${users.length} user${users.length > 1 ? 's' : ''} successfully`);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        const errorMessage = 'Failed to load users. Please make sure the server is running.';
        showError(errorMessage);
        showErrorToast(errorMessage);
    }
}

// Display users in table format
function displayUsers(userList) {
    const userTableDiv = document.getElementById('userTable');
    
    if (userList.length === 0) {
        userTableDiv.innerHTML = `
            <div class="no-users">
                <h3>👥 No Users Found</h3>
                <p>There are no users in the system yet.</p>
                <p>Click "Add New User" to create your first user!</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <table class="user-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Full Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Interest</th>
                    <th>Description</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${userList.map(user => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.fullname || (user.firstname + ' ' + user.lastname)}</td>
                        <td>${user.age}</td>
                        <td>${capitalizeFirst(user.gender)}</td>
                        <td>${user.interest || '-'}</td>
                        <td>${truncateText(user.description || '-', 50)}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-edit" onclick="editUser(${user.id})">Edit</button>
                                <button class="btn-delete" onclick="deleteUser(${user.id})">Delete</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    userTableDiv.innerHTML = tableHTML;
}

// Update user count display
function updateUserCount(count) {
    const userCountDiv = document.getElementById('userCount');
    userCountDiv.textContent = `Total users: ${count}`;
}

// Show error message
function showError(message) {
    const userTableDiv = document.getElementById('userTable');
    userTableDiv.innerHTML = `<div class="error">${message}</div>`;
}

// Utility function to capitalize first letter
function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Utility function to truncate text
function truncateText(text, maxLength) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Delete user function
async function deleteUser(userId) {
    // Find the user to get their name for the confirmation
    const user = users.find(u => u.id === userId);
    const userName = user ? `${user.firstname} ${user.lastname}` : 'this user';
    
    if (!confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`)) {
        showInfoToast('Delete operation cancelled');
        return;
    }
    
    try {
        console.log('Deleting user with ID:', userId);
        showInfoToast('Deleting user...');
        
        const response = await axios.delete(`http://localhost:3000/users/${userId}`);
        console.log('Delete successful:', response.data);
        
        // Show success message
        showSuccessToast(`${userName} has been deleted successfully! 🗑️`);
        
        // Reload users list
        await loadUsers();
    } catch (error) {
        console.error('Error deleting user:', error);
        let errorMessage = 'Failed to delete user. ';
        
        if (error.response && error.response.data && error.response.data.message) {
            errorMessage += error.response.data.message;
        } else {
            errorMessage += 'Please try again.';
        }
        
        showErrorToast(errorMessage);
    }
}

// Edit user function - redirect to index.html with edit mode
function editUser(userId) {
    // Find the user to get their name
    const user = users.find(u => u.id === userId);
    const userName = user ? `${user.firstname} ${user.lastname}` : 'user';
    
    showInfoToast(`Redirecting to edit ${userName}...`);
    
    // Small delay to show the toast before redirect
    setTimeout(() => {
        window.location.href = `index.html?mode=edit&id=${userId}`;
    }, 800);
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    console.log('User management page loaded');
    showInfoToast('Loading user management system...');
    loadUsers();
});

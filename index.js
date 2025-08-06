// Global variables
let isEditMode = false;
let editUserId = null;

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

// Show error messages (keep for form validation display)
function showErrors(errors) {
    const errorDiv = document.getElementById('errorMessages');
    if (errors && errors.length > 0) {
        errorDiv.innerHTML = '<ul>' + errors.map(error => `<li>${error}</li>`).join('') + '</ul>';
        errorDiv.style.display = 'block';
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Also show as toast for better visibility
        const errorMessage = errors.length === 1 ? errors[0] : `${errors.length} validation errors found`;
        showErrorToast(errorMessage);
    } else {
        errorDiv.style.display = 'none';
    }
}

// Clear form
function clearForm() {
    document.querySelector("input[name=firstname]").value = '';
    document.querySelector("input[name=lastname]").value = '';
    document.querySelector("input[name=age]").value = '';
    
    // Clear gender radio buttons
    document.querySelectorAll("input[name=gender]").forEach(radio => {
        radio.checked = false;
    });
    
    // Clear interest checkboxes
    document.querySelectorAll("input[name=interest]").forEach(checkbox => {
        checkbox.checked = false;
    });
    
    document.querySelector("textarea[name=description]").value = '';
    showErrors([]);
}

// Get user data from form
function getUserDataFromForm() {
    let firstNameDOM = document.querySelector("input[name=firstname]");
    let lastNameDOM = document.querySelector("input[name=lastname]");
    let ageDOM = document.querySelector("input[name=age]");
    let genderDOM = document.querySelector("input[name=gender]:checked");
    let interestDOMs = document.querySelectorAll("input[name=interest]:checked");
    let descriptionDOM = document.querySelector("textarea[name=description]");

    let interest = Array.from(interestDOMs)
        .map((i) => i.value)
        .join(", ");

    return {
        firstname: firstNameDOM?.value?.trim() || "",
        lastname: lastNameDOM?.value?.trim() || "",
        age: parseInt(ageDOM?.value) || 0,
        gender: genderDOM?.value || "",
        interest: interest || "",
        description: descriptionDOM?.value?.trim() || "",
    };
}

// Fill form with user data (for edit mode)
function fillFormWithUserData(user) {
    document.querySelector("input[name=firstname]").value = user.firstname || '';
    document.querySelector("input[name=lastname]").value = user.lastname || '';
    document.querySelector("input[name=age]").value = user.age || '';
    
    // Set gender radio button
    if (user.gender) {
        const genderRadio = document.querySelector(`input[name=gender][value="${user.gender}"]`);
        if (genderRadio) {
            genderRadio.checked = true;
        }
    }
    
    // Set interest checkboxes
    if (user.interest) {
        const interests = user.interest.split(',').map(i => i.trim());
        interests.forEach(interest => {
            const interestCheckbox = document.querySelector(`input[name=interest][value="${interest}"]`);
            if (interestCheckbox) {
                interestCheckbox.checked = true;
            }
        });
    }
    
    document.querySelector("textarea[name=description]").value = user.description || '';
}

// Load user data for editing
async function loadUserForEdit(userId) {
    try {
        console.log('Loading user for edit:', userId);
        const response = await axios.get(`http://localhost:3000/users/${userId}`);
        const user = response.data;
        
        fillFormWithUserData(user);
        console.log('User data loaded for edit:', user);
    } catch (error) {
        console.error('Error loading user for edit:', error);
        let errorMessage = 'Failed to load user data. ';
        
        if (error.response && error.response.data && error.response.data.message) {
            errorMessage += error.response.data.message;
        } else {
            errorMessage += 'Please try again.';
        }
        
        showErrors([errorMessage]);
        showErrorToast(errorMessage);
    }
}

// Submit data (create or update)
async function submitData() {
    const userData = getUserDataFromForm();
    console.log(isEditMode ? 'Edit data:' : 'Submit data:', userData);
    
    // Frontend validation
    const validation = validateUserData(userData);
    if (!validation.isValid) {
        showErrors(validation.errors);
        return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = isEditMode ? 'Updating...' : 'Submitting...';
    submitBtn.disabled = true;
    
    try {
        let response;
        
        if (isEditMode && editUserId) {
            // Update existing user
            response = await axios.put(`http://localhost:3000/users/${editUserId}`, userData);
            console.log('User updated successfully:', response.data);
            showSuccessToast('User updated successfully! 🎉');
        } else {
            // Create new user
            response = await axios.post("http://localhost:3000/users", userData);
            console.log('User created successfully:', response.data);
            showSuccessToast('User created successfully! 🎉');
        }
        
        showErrors([]); // Clear any previous errors
        
        // Show success message and provide options
        setTimeout(() => {
            const goToUserList = confirm(isEditMode ? 
                'Do you want to go to the user list to see all users?' : 
                'Do you want to go to the user list or create another user?');
                
            if (goToUserList) {
                showInfoToast('Redirecting to user list...');
                setTimeout(() => {
                    window.location.href = 'user.html';
                }, 1000);
            } else if (!isEditMode) {
                showInfoToast('Form cleared for new user');
                clearForm();
            }
        }, 1500);
        
    } catch (error) {
        console.error('Error submitting data:', error);
        let errorMessages = [];
        
        if (error.response && error.response.data && error.response.data.message) {
            errorMessages.push(error.response.data.message);
        } else {
            errorMessages.push('Failed to ' + (isEditMode ? 'update' : 'create') + ' user. Please try again.');
        }
        
        showErrors(errorMessages);
    } finally {
        // Restore button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Get URL parameters
function getUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    return {
        mode: urlParams.get('mode'),
        id: urlParams.get('id')
    };
}

// Initialize the form based on URL parameters
function initializeForm() {
    const params = getUrlParams();
    
    if (params.mode === 'edit' && params.id) {
        isEditMode = true;
        editUserId = parseInt(params.id, 10);
        
        // Update UI for edit mode
        document.getElementById('formTitle').textContent = 'Edit User';
        document.getElementById('submitBtn').textContent = 'Update User';
        document.title = 'Edit User';
        
        // Load user data
        loadUserForEdit(editUserId);
    } else {
        isEditMode = false;
        editUserId = null;
        
        // Update UI for create mode
        document.getElementById('formTitle').textContent = 'Register Form';
        document.getElementById('submitBtn').textContent = 'Submit';
        document.title = 'Register Form';
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Form page loaded');
    
    // Show welcome message
    const params = getUrlParams();
    if (params.mode === 'edit' && params.id) {
        showInfoToast('Loading user data for editing...');
    } else {
        showInfoToast('Welcome! Fill out the form to create a new user.');
    }
    
    initializeForm();
});

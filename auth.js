// Shared Authentication and Redirection Logic

function checkAuthRedirection() {
    const user = localStorage.getItem('currentUser');
    const path = window.location.pathname;
    const page = path.split("/").pop();

    // Pages that are for users/guests only
    const userPages = ['index.html', 'menu.html', 'cart.html', 'profile.html', 'login.html', ''];
    // Pages that are for admin only
    const adminPages = ['admin.html'];

    if (user === 'admin') {
        // If admin is logged in and tries to go to a user page (except login/logout logic handled elsewhere)
        // We redirect them to admin.html to keep them in their panel
        if (userPages.includes(page) && page !== 'login.html') {
            window.location.href = 'admin.html';
        }
    } else {
        // If non-admin (user or guest) tries to access admin.html
        if (adminPages.includes(page)) {
            window.location.href = 'login.html';
        }
    }
}

// Run check on load
document.addEventListener('DOMContentLoaded', checkAuthRedirection);

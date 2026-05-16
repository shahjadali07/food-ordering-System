// select elements

const header = document.querySelector(".header");
const nav = document.querySelector(".nav");
const ul = document.querySelector(".nav__menu");

// sticky navigation using Intersection observer api for better performance

const navHeight = nav.getBoundingClientRect().height;

const stickyNav = (entries) => {
  const [entry] = entries;

  if (!entry.isIntersecting) nav.classList.add("header__sticky");
  else nav.classList.remove("header__sticky");
};

const headerObserver = new IntersectionObserver(stickyNav, {
  root: null,
  threshold: 0,
  rootMargin: `${navHeight}px`,
});

headerObserver.observe(header);

// page navigation scroll smoothly with event delegation
const sections = document.querySelectorAll("section");

ul.addEventListener("click", (e) => {
  if (e.target.classList.contains("nav__link")) {
    const id = e.target.getAttribute("href");

    if (id.startsWith("#")) {
      e.preventDefault();
      document.querySelector(id).scrollIntoView({ behavior: "smooth" });
      sections.forEach((section) => (section.style.paddingTop = "100px"));
    }
  }
});

// fading animation with better performance
const allSections = document.querySelectorAll(".section");

const fadingSection = (entries, observer) => {
  const [entry] = entries;
  if (!entry.isIntersecting) return;
  entry.target.classList.remove("section__hidden");
  observer.unobserve(entry.target);
};

const sectionObserver = new IntersectionObserver(fadingSection, {
  root: null,
  threshold: 0.12,
});

allSections.forEach((section) => {
  sectionObserver.observe(section);
  section.classList.add("section__hidden");
});

// mobile menu
const mobileMenu = document.querySelector(".mobile__menu");
const overlay = document.querySelector(".navigation");

const showMenu = () => {
  overlay.classList.add("show__menu");
};

const hideMenu = () => {
  overlay.classList.remove("show__menu");
};

mobileMenu.addEventListener("click", showMenu);
overlay.addEventListener("click", hideMenu);


// User Session & Dropdown Logic
document.addEventListener('DOMContentLoaded', () => {
  checkUserSession();
});

function checkUserSession() {
  const user = localStorage.getItem('currentUser');

  if (user) {
    const loginLinks = document.querySelectorAll('.login-link');

    loginLinks.forEach(link => {
      const parentLi = link.parentElement;

      // Show Cart Link
      const cartNav = document.getElementById('nav-cart');
      if (cartNav) cartNav.style.display = 'block';

      // Replace Login Link with User Name & Dropdown
      parentLi.classList.add('user-dropdown-container');
      parentLi.innerHTML = `
                <a href='#' class='nav__link user-name-link'>
                    <i class='ri-user-smile-line'></i> ${user} <i class='ri-arrow-down-s-line'></i>
                </a>
                <ul class='user-dropdown'>
                    <li><a href='profile.html'><i class='ri-user-settings-line'></i> My Profile</a></li>
                    <li><a href='cart.html'><i class='ri-shopping-bag-3-line'></i> My Orders</a></li>
                    <li><a href='#' onclick='logoutUser()'><i class='ri-logout-box-line'></i> Logout</a></li>
                </ul>
            `;
    });
  }
}

function logoutUser() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  }
}


// Menu Page Logic: Load Items from LocalStorage
document.addEventListener('DOMContentLoaded', () => {
  checkUserSession();

  // Check if we are on the menu page
  const foodGrid = document.querySelector('.food-grid');
  if (foodGrid) {
    loadMenuItems(foodGrid);
  }
});

function loadMenuItems(container) {
  const menuItems = JSON.parse(localStorage.getItem('menuItems')) || [];

  menuItems.forEach(item => {
    const itemCard = document.createElement('div');
    itemCard.className = 'food-card';
    itemCard.innerHTML = `
            <div class="card-top">
                <div class="restaurant-info">
                    <h4>By Ayyappan Dosa</h4>
                    <div class="meta-info"><i class="ri-star-fill"></i> New • 30-40 MINS</div>
                </div>
                <i class="ri-arrow-right-line arrow-icon"></i>
            </div>
            <div class="card-divider"></div>
            <div class="card-body">
                <div class="food-details">
                    <div class="veg-icon">
                        <div class="circle"></div>
                    </div>
                    <h3>${item.name}</h3>
                    <div class="price">₹${item.price}</div>
                    <div class="more-details">More Details ></div>
                </div>
                <div class="food-image-container">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='./images/product-01.png'">
                    <button class="add-btn" onclick="addToCart({name: '${item.name}', price: ${item.price}})">ADD</button>
                    ${item.desc ? '<div class="customisable-text">' + item.desc + '</div>' : ''}
                </div>
            </div>
        `;
    container.appendChild(itemCard);
  });
}

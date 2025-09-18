// Global variables
let currentRecipes = [];
let currentCategory = "pizza";
let displayedCount = 0;
const recipesPerPage = 6;

// Category data
const categoryData = {
  pizza: {
    icon: "🍕",
    name: "Pizza",
    desc: "Delicious Italian pizzas with fresh toppings",
  },
  pasta: {
    icon: "🍝",
    name: "Pasta",
    desc: "Fresh handmade pasta with authentic sauces",
  },
  burger: {
    icon: "🍔",
    name: "Burgers",
    desc: "Juicy burgers with premium ingredients",
  },
  chicken: {
    icon: "🍗",
    name: "Chicken",
    desc: "Grilled and fried chicken specialties",
  },
  dessert: {
    icon: "🧁",
    name: "Desserts",
    desc: "Sweet treats and delightful desserts",
  },
  salad: {
    icon: "🥗",
    name: "Salads",
    desc: "Fresh and healthy salad combinations",
  },
  soup: {
    icon: "🍜",
    name: "Soups",
    desc: "Warm and comforting soup varieties",
  },
  seafood: {
    icon: "🦐",
    name: "Seafood",
    desc: "Fresh seafood dishes from the ocean",
  },
  bread: {
    icon: "🍞",
    name: "Bread",
    desc: "Freshly baked breads and pastries",
  },
  breakfast: {
    icon: "🥞",
    name: "Breakfast",
    desc: "Start your day with delicious breakfast",
  },
};

// Initialize page
document.addEventListener("DOMContentLoaded", function () {
  // Load default category on page load
  selectCategory(
    document.querySelector('.category-tag[data-category="pizza"]'),
    "pizza"
  );

  // Add enter key listener for search
  document
    .getElementById("searchInput")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        searchRecipes();
      }
    });

  // Initialize contact form
  document
    .getElementById("contactForm")
    .addEventListener("submit", handleContactForm);

  // Initialize smooth scrolling
  initializeSmoothScrolling();
});

// Select category function
function selectCategory(button, category) {
  // Update active button
  document
    .querySelectorAll(".category-tag")
    .forEach((tag) => tag.classList.remove("active"));
  button.classList.add("active");

  // Update category info
  const categoryInfo = categoryData[category];
  document.getElementById("selectedCategoryIcon").textContent =
    categoryInfo.icon;
  document.getElementById("selectedCategoryName").textContent =
    categoryInfo.name;
  document.getElementById("selectedCategoryDesc").textContent =
    categoryInfo.desc;
  document.getElementById("selectedCategoryDisplay").style.display = "block";

  // Load recipes for this category
  currentCategory = category;
  getRecipes(category);
}

// Search recipes function
function searchRecipes() {
  const searchTerm = document.getElementById("searchInput").value.trim();
  if (searchTerm) {
    // Remove active state from category tags
    document
      .querySelectorAll(".category-tag")
      .forEach((tag) => tag.classList.remove("active"));

    // Update display for search
    document.getElementById("selectedCategoryIcon").textContent = "🔍";
    document.getElementById(
      "selectedCategoryName"
    ).textContent = `Search: ${searchTerm}`;
    document.getElementById(
      "selectedCategoryDesc"
    ).textContent = `Search results for "${searchTerm}"`;
    document.getElementById("selectedCategoryDisplay").style.display = "block";

    currentCategory = searchTerm;
    getRecipes(searchTerm);
  }
}

// API Functions
async function getRecipes(meal) {
  try {
    // Show loading
    showLoading();

    // Scroll to recipes section smoothly
    setTimeout(() => {
      document.getElementById("selectedCategoryDisplay").scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);

    const response = await fetch(
      `https://forkify-api.herokuapp.com/api/v2/recipes?search=${meal}`
    );
    const data = await response.json();

    // Hide loading
    hideLoading();

    if (data.data && data.data.recipes && data.data.recipes.length > 0) {
      currentRecipes = data.data.recipes;
      displayedCount = 0;
      displayRecipes(currentRecipes, meal, true);
    } else {
      displayNoResults();
    }
  } catch (error) {
    hideLoading();
    console.error("Error fetching recipes:", error);
    displayError();
  }
}

async function getRecipesId(recipeId) {
  try {
    const response = await fetch(
      `https://forkify-api.herokuapp.com/api/v2/recipes/${recipeId}`
    );
    const data = await response.json();

    if (data.data && data.data.recipe) {
      displayRecipe(data.data.recipe);
    }
  } catch (error) {
    console.error("Error fetching recipe details:", error);
    alert("Error loading recipe details. Please try again.");
  }
}

// Display functions
function showLoading() {
  document.getElementById("loading").style.display = "block";
  document.getElementById("recipesContainer").style.display = "none";
}

function hideLoading() {
  document.getElementById("loading").style.display = "none";
}

function displayRecipes(recipes, mealType, isNewSearch = false) {
  const recipesRow = document.getElementById("recipesRow");
  const recipesContainer = document.getElementById("recipesContainer");
  const resultsCount = document.getElementById("resultsCount");
  const loadMoreContainer = document.getElementById("loadMoreContainer");

  // Clear previous results if new search
  if (isNewSearch) {
    recipesRow.innerHTML = "";
    displayedCount = 0;
  }

  if (recipes.length === 0) {
    displayNoResults();
    return;
  }

  // Calculate recipes to show
  const startIndex = displayedCount;
  const endIndex = Math.min(startIndex + recipesPerPage, recipes.length);
  const recipesToShow = recipes.slice(startIndex, endIndex);

  // Add recipe cards
  recipesToShow.forEach((recipe) => {
    const recipeCard = createRecipeCard(recipe);
    recipesRow.innerHTML += recipeCard;
  });

  // Update counters
  displayedCount = endIndex;
  resultsCount.textContent = `${displayedCount} of ${recipes.length} recipes`;

  // Show/hide load more button
  if (displayedCount < recipes.length) {
    loadMoreContainer.style.display = "block";
  } else {
    loadMoreContainer.style.display = "none";
  }

  // Show recipes container
  recipesContainer.style.display = "block";
}

function createRecipeCard(recipe) {
  return `
          <div class="col-md-4 col-sm-6 mb-4">
            <div class="recipe-card" onclick="getRecipesId('${recipe.id}')">
              <img src="${recipe.image_url}" alt="${recipe.title}" 
                   onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=250&fit=crop'">
              <div class="card-body p-3">
                <h6 class="fw-bold mb-2" title="${recipe.title}">${truncateText(
    recipe.title,
    50
  )}</h6>
                <p class="text-muted small mb-2">
                  <i class="fas fa-user"></i> ${recipe.publisher}
                </p>
                <div class="d-flex justify-content-between align-items-center">
                  <small class="text-muted">
                    <i class="fas fa-clock"></i> Quick Recipe
                  </small>
                  <button class="btn btn-sm btn-warning">
                    <i class="fas fa-eye"></i> View
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;
}

function loadMoreRecipes() {
  displayRecipes(currentRecipes, currentCategory, false);
}

function displayRecipe(recipe) {
  const modalTitle = document.getElementById("recipeModalTitle");
  const modalBody = document.getElementById("recipeModalBody");

  modalTitle.textContent = recipe.title;

  // Create ingredients list
  let ingredientsList = "";
  if (recipe.ingredients && recipe.ingredients.length > 0) {
    ingredientsList =
      '<div class="ingredients-section mt-4"><h6 class="text-main mb-3"><i class="fas fa-list"></i> Ingredients:</h6><div class="row">';

    recipe.ingredients.forEach((ingredient, index) => {
      if (ingredient.description) {
        const colClass = recipe.ingredients.length > 6 ? "col-md-6" : "col-12";
        ingredientsList += `
                <div class="${colClass} mb-2">
                  <div class="ingredient-item p-2 border-start border-warning">
                    <i class="fas fa-check text-warning me-2"></i>
                    ${ingredient.quantity || ""} ${ingredient.unit || ""} ${
          ingredient.description
        }
                  </div>
                </div>
              `;
      }
    });
    ingredientsList += "</div></div>";
  }

  modalBody.innerHTML = `
          <div class="row">
            <div class="col-md-5">
              <img src="${recipe.image_url}" alt="${recipe.title}" 
                   class="img-fluid rounded shadow mb-3" 
                   onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'">
            </div>
            <div class="col-md-7">
              <div class="recipe-info">
                <div class="info-item mb-3">
                  <h6 class="text-main mb-1"><i class="fas fa-utensils"></i> Publisher:</h6>
                  <p class="mb-0">${recipe.publisher}</p>
                </div>
                
                <div class="row">
                  <div class="col-6">
                    <div class="info-item mb-3">
                      <h6 class="text-main mb-1"><i class="fas fa-clock"></i> Cooking Time:</h6>
                      <p class="mb-0">${recipe.cooking_time} minutes</p>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="info-item mb-3">
                      <h6 class="text-main mb-1"><i class="fas fa-users"></i> Servings:</h6>
                      <p class="mb-0">${recipe.servings} people</p>
                    </div>
                  </div>
                </div>
                
                <div class="text-center mt-4">
                  ${
                    recipe.source_url
                      ? `
                    <a href="${recipe.source_url}" target="_blank" class="btn btn-warning">
                      <i class="fas fa-external-link-alt"></i> View Full Recipe
                    </a>
                  `
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>
          
          ${ingredientsList}
        `;

  // Show modal
  new bootstrap.Modal(document.getElementById("recipeModal")).show();
}

function displayNoResults() {
  const recipesRow = document.getElementById("recipesRow");
  const recipesContainer = document.getElementById("recipesContainer");
  const resultsCount = document.getElementById("resultsCount");
  const loadMoreContainer = document.getElementById("loadMoreContainer");

  recipesRow.innerHTML = `
          <div class="col-12 text-center py-5">
            <div class="alert alert-info border-0 shadow-sm">
              <i class="fas fa-search fa-3x text-muted mb-3"></i>
              <h5 class="text-muted">No recipes found</h5>
              <p class="mb-0">Try searching for a different ingredient or dish name.</p>
            </div>
          </div>
        `;

  resultsCount.textContent = "0 recipes found";
  loadMoreContainer.style.display = "none";
  recipesContainer.style.display = "block";
}

function displayError() {
  const recipesRow = document.getElementById("recipesRow");
  const recipesContainer = document.getElementById("recipesContainer");
  const resultsCount = document.getElementById("resultsCount");
  const loadMoreContainer = document.getElementById("loadMoreContainer");

  recipesRow.innerHTML = `
          <div class="col-12 text-center py-5">
            <div class="alert alert-danger border-0 shadow-sm">
              <i class="fas fa-exclamation-triangle fa-3x text-danger mb-3"></i>
              <h5 class="text-danger">Error loading recipes</h5>
              <p class="mb-0">Please check your internet connection and try again.</p>
            </div>
          </div>
        `;

  resultsCount.textContent = "Error occurred";
  loadMoreContainer.style.display = "none";
  recipesContainer.style.display = "block";
}

function hideRecipes() {
  document.getElementById("recipesContainer").style.display = "none";
  document.getElementById("selectedCategoryDisplay").style.display = "none";
  document.getElementById("searchInput").value = "";

  // Reset to first category
  const firstTag = document.querySelector(
    '.category-tag[data-category="pizza"]'
  );
  if (firstTag) {
    selectCategory(firstTag, "pizza");
  }
}

// Helper functions
function truncateText(text, length) {
  return text.length > length ? text.substring(0, length) + "..." : text;
}

function bookNow() {
  alert(
    "Booking feature coming soon! Please call us at +1 234 567 8900 to make a reservation."
  );
}

function handleContactForm(e) {
  e.preventDefault();

  // Simulate form submission
  const formData = new FormData(e.target);
  const name = formData.get("name") || "Guest";

  // Show success message
  alert(`Thank you ${name} for your message! We will get back to you soon.`);

  // Reset form
  e.target.reset();
}

function initializeSmoothScrolling() {
  // Smooth scrolling for navigation links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });
}

// Utility functions for better UX
function showToast(message, type = "info") {
  // Simple toast notification
  const toast = document.createElement("div");
  toast.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
  toast.style.zIndex = "9999";
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Add loading animation to buttons
function addButtonLoading(button) {
  const originalText = button.innerHTML;
  button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
  button.disabled = true;

  return () => {
    button.innerHTML = originalText;
    button.disabled = false;
  };
}

// Enhanced error handling
window.addEventListener("unhandledrejection", function (event) {
  console.error("Unhandled promise rejection:", event.reason);
  showToast("Something went wrong. Please try again.", "danger");
});

// Responsive navigation
function updateNavigation() {
  const navbar = document.querySelector(".navbar");
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      // Close mobile menu after clicking a link
      const navbarCollapse = document.querySelector(".navbar-collapse");
      if (navbarCollapse.classList.contains("show")) {
        navbarCollapse.classList.remove("show");
      }
    });
  });
}

// Initialize additional features
document.addEventListener("DOMContentLoaded", function () {
  updateNavigation();

  // Add keyboard navigation
  document.addEventListener("keydown", function (e) {
    // Close modal with Escape key
    if (e.key === "Escape") {
      const modal = document.querySelector(".modal.show");
      if (modal) {
        bootstrap.Modal.getInstance(modal).hide();
      }
    }
  });

  // Add intersection observer for animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  // Observe elements for animation
  document
    .querySelectorAll(".recipe-card, .contact-card, .info-item")
    .forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
      observer.observe(el);
    });
});

(function () {
  // Mobile navigation toggle
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Catalog search, filter, sort, and Load More on games.html
  const grid = document.getElementById("gamesCatalogGrid");
  if (!grid) return;

  const searchInput = document.getElementById("catalogSearch");
  const genreFilter = document.getElementById("genreFilter");
  const difficultyFilter = document.getElementById("difficultyFilter");
  const sortSelect = document.getElementById("sortSelect");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const resultsCount = document.getElementById("resultsCount");

  const allCards = Array.from(grid.querySelectorAll(".game-card"));
  const initialOrder = allCards.slice();
  const pageSize = 12;
  let visibleLimit = pageSize;

  // Read initial ?q= parameter from home search bar
  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get("q");
  if (initialQuery && searchInput) {
    searchInput.value = initialQuery;
  }

  function updateCatalog() {
    const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const genre = genreFilter ? genreFilter.value : "";
    const diff = difficultyFilter ? difficultyFilter.value : "";
    const sortVal = sortSelect ? sortSelect.value : "popularity";

    let ordered = allCards.slice();
    if (sortVal === "title-asc") {
      ordered.sort((a, b) => a.dataset.title.localeCompare(b.dataset.title));
    } else if (sortVal === "title-desc") {
      ordered.sort((a, b) => b.dataset.title.localeCompare(a.dataset.title));
    } else {
      ordered = initialOrder.slice();
    }

    const matches = ordered.filter((card) => {
      const title = card.dataset.title || "";
      const text = card.textContent.toLowerCase();
      const cardGenre = card.dataset.genre || "";
      const cardDiff = card.dataset.difficulty || "";

      const matchesQuery = !q || title.includes(q) || text.includes(q);
      const matchesGenre = !genre || cardGenre === genre || text.includes(genre);
      const matchesDiff = !diff || cardDiff === diff;
      return matchesQuery && matchesGenre && matchesDiff;
    });

    // Reorder DOM nodes cleanly
    ordered.forEach((card) => {
      card.style.display = "none";
      grid.appendChild(card);
    });

    matches.forEach((card, idx) => {
      card.style.display = idx < visibleLimit ? "" : "none";
    });

    if (resultsCount) {
      resultsCount.textContent =
        "Showing " + Math.min(matches.length, visibleLimit) + " of " + matches.length + " matching games";
    }

    if (loadMoreBtn) {
      loadMoreBtn.style.display = matches.length > visibleLimit ? "inline-flex" : "none";
    }
  }

  [searchInput, genreFilter, difficultyFilter, sortSelect].forEach((el) => {
    if (el) {
      el.addEventListener("input", function () {
        visibleLimit = pageSize;
        updateCatalog();
      });
      el.addEventListener("change", function () {
        visibleLimit = pageSize;
        updateCatalog();
      });
    }
  });

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", function () {
      visibleLimit += pageSize;
      updateCatalog();
    });
  }

  updateCatalog();
})();

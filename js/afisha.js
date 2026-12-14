document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('afisha-grid');
  const monthButtons = document.querySelectorAll('.afisha__month-btn');
  const filterGenre = document.getElementById('filter-genre');
  const filterFormat = document.getElementById('filter-format');
  const filterStage = document.getElementById('filter-stage');
  const filterActions = document.getElementById('afisha-filter-actions');
  const resetFilters = document.getElementById('reset-filters');
  const emptyState = document.getElementById('afisha-empty');
  const moreWrap = document.getElementById('afisha-more-wrap');
  const loadMoreButton = document.getElementById('btn-load-more');
  const statusMessage = document.getElementById('afisha-status');

  if (!grid || !filterGenre || !filterFormat || !filterStage ||
      !emptyState || !moreWrap || !loadMoreButton || !statusMessage || !filterActions || !resetFilters) {
    return;
  }

  const cards = Array.from(grid.querySelectorAll('.afisha-card'));
  const filters = [filterGenre, filterFormat, filterStage];
  const emptyText = emptyState.querySelector('p');
  const cardsPerPage = 6;

  let currentMonth = 'october';
  let visibleLimit = cardsPerPage;

  function isFilterActive(select) {
    return select.value !== '' && select.value !== 'all';
  }

  // Пустая подсказка и пункт «Все» отключают соответствующий фильтр
  function getMatchingCards() {
    return cards.filter(card => {
      const matchesMonth = card.dataset.month === currentMonth;
      const matchesGenre = !isFilterActive(filterGenre) ||
        card.dataset.genre === filterGenre.value;
      const matchesFormat = !isFilterActive(filterFormat) ||
        card.dataset.format === filterFormat.value;
      const matchesStage = !isFilterActive(filterStage) ||
        card.dataset.stage === filterStage.value;

      return matchesMonth && matchesGenre && matchesFormat && matchesStage;
    });
  }

  function updateMonthButtons() {
    monthButtons.forEach(button => {
      const isActive = button.dataset.month === currentMonth;

      button.setAttribute('aria-pressed', String(isActive));
    });
  }

  // управляет только видимостью карточек
  function updateAfisha(announceResults = true) {
    const matchingCards = getMatchingCards();
    const visibleCards = matchingCards.slice(0, visibleLimit);
    const hasMonthEvents = cards.some(card => card.dataset.month === currentMonth);

    cards.forEach(card => {
      card.hidden = true;
    });

    visibleCards.forEach(card => {
      card.hidden = false;
    });

    grid.hidden = matchingCards.length === 0;
    emptyState.hidden = matchingCards.length !== 0;
    moreWrap.hidden = matchingCards.length <= visibleLimit;
    filterActions.hidden = !filters.some(isFilterActive);

    if (hasMonthEvents) {
      emptyText.textContent = 'По выбранным фильтрам спектаклей не найдено';
    } else {
      emptyText.textContent = 'На этот месяц спектаклей не запланировано';
    }

    // aria-live сообщает о результатах после действий пользователя
    if (announceResults) {
      if (matchingCards.length > 0) {
        statusMessage.textContent = `Показано ${visibleCards.length} из ${matchingCards.length} спектаклей`;
      } else {
        statusMessage.textContent = emptyText.textContent;
      }
    }

    updateMonthButtons();
    return visibleCards;
  }

  // При смене месяца или фильтра начинается с первых шести результатов
  monthButtons.forEach(button => {
    button.addEventListener('click', () => {
      currentMonth = button.dataset.month;
      visibleLimit = cardsPerPage;
      updateAfisha();
    });
  });

  filters.forEach(select => {
    select.addEventListener('change', () => {
      visibleLimit = cardsPerPage;
      updateAfisha();
    });
  });
  // Скрипт снейронил в Antigravity (Gemini Flash 3.8)
  resetFilters.addEventListener('click', () => {
    filters.forEach(select => {
      select.value = '';
    });
    visibleLimit = cardsPerPage;
    updateAfisha();
    filterGenre.focus();
  });

  loadMoreButton.addEventListener('click', () => {
    const previousCount = cards.filter(card => !card.hidden).length;

    visibleLimit += cardsPerPage;
    const visibleCards = updateAfisha();
    const firstNewCard = visibleCards[previousCount];

    // Переносим фокус на первый добавленный спектакль для навигации с клавиатуры.
    if (firstNewCard) {
      const heading = firstNewCard.querySelector('h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  });

  // При открытии страницы - октябрь без объявления
  updateAfisha(false);
});

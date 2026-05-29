const VARIANTS = {
  '250mg': {
    '10pills': null,
    '20pills': { price: 82 },
    '30pills': { price: 93,  oldPrice: 123  },
    '60pills': { price: 113, oldPrice: 246  },
    '90pills': { price: 122, oldPrice: 369  },
    '120pills': { price: 142, oldPrice: 492  },
    '180pills': { price: 203, oldPrice: 738  },
    '270pills': { price: 244, oldPrice: 1107 },
    '360pills': { price: 284, oldPrice: 1476 },
  },
  '500mg': {
    '10pills': { price: 78  },
    '20pills': { price: 89,  oldPrice: 156  },
    '30pills': { price: 98,  oldPrice: 234  },
    '60pills': { price: 117, oldPrice: 468  },
    '90pills': { price: 128, oldPrice: 702  },
    '120pills': { price: 156, oldPrice: 936  },
    '180pills': { price: 215, oldPrice: 1404 },
    '240pills': { price: 233, oldPrice: 1872 },
    '270pills': null,
    '360pills': { price: 332, oldPrice: 2808 },
  },
};

const state = {
  dosage: '250mg',
  package: '20pills',
  quantity: 1,
};

// Radio elements
const dosageRadios= document.querySelectorAll("[data-js-dosage]");
const packageRadios= document.querySelectorAll("[data-js-package]");

// Quantity elements
const quantityInput= document.querySelector("[data-js-quantity-input]");
const quantityMinus= document.querySelector("[data-js-quantity-btn-minus]");
const quantityPlus = document.querySelector("[data-js-quantity-btn-plus]");

// Price elements
const priceCurrentEl = document.querySelector("[data-js-product-price-current]");
const priceOldEl = document.querySelector("[data-js-product-price-old]");
const priceBadgeEl = document.querySelector("[data-js-product-price-badge]");

function updatePackageAvailability() {
  packageRadios.forEach(radio => {
    const key = radio.value;
    const dosageData = VARIANTS[state.dosage];
    const variant = dosageData ? dosageData[key] : undefined;
    const label = radio.parentElement;

    const isUnavailable = variant === null;
    const isAbsent = variant === undefined;

    radio.disabled = isUnavailable || isAbsent;
    label.classList.toggle('is-disabled', isUnavailable);
    label.classList.toggle('is-hidden', isAbsent);
    label.setAttribute('aria-disabled', isUnavailable || isAbsent);

    if (state.package === key && (isUnavailable || isAbsent)) {
      const firstAvailable = Object.entries(dosageData)
        .find(([, val]) => val !== null && val !== undefined);

      if (firstAvailable) {
        state.package = firstAvailable[0];
        const newRadio = document.querySelector(`[name="package"][value="${state.package}"]`);
        if (newRadio) newRadio.checked = true;
      }
    }
  });
}

function calcDiscount(price, oldPrice) {
  if (!oldPrice) return null;
  return Math.round((1 - price / oldPrice) * 100);
}

function updatePrice() {
  const dosageData = VARIANTS[state.dosage];
  if (!dosageData) return;

  const variant = dosageData[state.package];
  if (!variant) return;

  const { price, oldPrice } = variant;
  const totalPrice    = (price    * state.quantity).toFixed(2);
  const totalOldPrice = oldPrice ? (oldPrice * state.quantity).toFixed(2) : null;
  const discount      = calcDiscount(price, oldPrice);

  priceCurrentEl.textContent = `$${totalPrice}`;
  priceCurrentEl.setAttribute('value', totalPrice);

  if (totalOldPrice) {
    priceOldEl.textContent = `$${totalOldPrice}`;
    priceOldEl.setAttribute('value', totalOldPrice);
    priceOldEl.hidden = false;
  } else {
    priceOldEl.hidden = true;
  }

  if (discount) {
    priceBadgeEl.textContent = `-${discount}%`;
    priceBadgeEl.hidden = false;
  } else {
    priceBadgeEl.hidden = true;
  }
}

function updateActiveStates() {
  dosageRadios.forEach(radio => {
    const btn = radio.parentElement;
    btn.classList.toggle('active', radio.value === state.dosage);
  });

  packageRadios.forEach(radio => {
    const btn = radio.parentElement;
    btn.classList.toggle('active', radio.value === state.package);
  });
}

function update() {
  updatePackageAvailability();
  updateActiveStates();
  updatePrice();
}

dosageRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    state.dosage = radio.value;
    update();
  });
});

console.log('packageRadios', packageRadios)

packageRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    if (!radio.disabled) {
      state.package = radio.value;
      update();
    }
  });
});

quantityMinus.addEventListener('click', () => {
  if (state.quantity > 1) {
    state.quantity--;
    quantityInput.value = state.quantity;
    updatePrice();
  }
});

quantityPlus.addEventListener('click', () => {
  if (state.quantity < 99) {
    state.quantity++;
    quantityInput.value = state.quantity;
    updatePrice();
  }
});

quantityInput.addEventListener('change', () => {
  const val = parseInt(quantityInput.value, 10);
  state.quantity = isNaN(val) || val < 1 ? 1 : Math.min(val, 99);
  quantityInput.value = state.quantity;
  updatePrice();
});

update();

const sidebarMenu = document.querySelector('.sidebar__menu');

function debounce(fn, delay) {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

window.addEventListener('resize', debounce(() => {
  if (window.innerWidth >= 800) {
    sidebarMenu.setAttribute('open', '');
  } else {
    sidebarMenu.removeAttribute('open');
  }
}, 200));

const burger = document.querySelector("[data-js-open-menu]");
const nav = document.querySelector("[data-js-header-menu]");
const closeBtn = document.querySelector("[data-js-close-menu]");

const openMenu = () => {
  nav.classList.add('open');
  burger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
};

const closeMenu = () => {
  nav.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

burger.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);
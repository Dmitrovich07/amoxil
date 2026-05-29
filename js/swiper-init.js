const swiper = new Swiper('.product__slider', {
  navigation: {
    nextEl: '.product__slider-button--next',
    prevEl: '.product__slider-button--prev',
  },

  scrollbar: {
    el: '.swiper-scrollbar',
  },
});
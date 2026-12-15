/* global TrelloPowerUp */
var ICON_URL = new URL('./icon.png', window.location.href).href;

TrelloPowerUp.initialize({
  'board-buttons': function () {
    return [
      {
        icon: {
          dark: ICON_URL,
          light: ICON_URL,
        },
        text: 'Duplicates',
        condition: 'always',
        callback: function (ctx) {
          return ctx.modal({
            url: './index.html?view=modal',
            fullscreen: false,
            title: 'Duplicate Card Detector',
            height: 660,
          });
        },
      },
    ];
  },
  'show-settings': function (t) {
    return t.modal({
      url: './index.html?view=modal&tab=settings',
      fullscreen: false,
      title: 'Duplicate Card Detector Settings',
      height: 660,
    });
  },
});

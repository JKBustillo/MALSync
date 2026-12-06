import { PageInterface } from '../../pageInterface';

export const MangaDass: PageInterface = {
  name: 'MangaDass',
  domain: 'https://mangadass.com',
  languages: ['English'],
  type: 'manga',
  urls: {
    match: ['*://mangadass.com/manga/*'],
  },
  sync: {
    isSyncPage($c) {
      return $c.url().urlPart(5).boolean().run();
    },
    getTitle($c) {
      return $c.querySelector('ol.breadcrumb li:nth-child(2) a').text().trim().run();
    },
    getIdentifier($c) {
      return $c.url().urlPart(4).run();
    },
    getOverviewUrl($c) {
      return $c.string('/manga/').concat($c.this('sync.getIdentifier').run()).urlAbsolute().run();
    },
    getEpisode($c) {
      // The slug turns the decimal point into a dash (324.5 → `chapter-324-5`).
      return $c.title().regex('Chapter\\s+(\\d+(?:\\.\\d+)?)', 1).number().ifNotReturn().run();
    },
    readerConfig: [
      {
        current: $c => $c.querySelectorAll('.read-content img').countAbove().run(),
        total: $c => $c.querySelectorAll('.read-content img').length().run(),
      },
    ],
  },
  overview: {
    isOverviewPage($c) {
      return $c
        .and($c.url().urlPart(4).boolean().run(), $c.url().urlPart(5).boolean().not().run())
        .run();
    },
    getTitle($c) {
      return $c.querySelector('.post-title h1').text().trim().run();
    },
    getIdentifier($c) {
      return $c.url().urlPart(4).run();
    },
    getImage($c) {
      return $c.querySelector('[property="og:image"]').getAttribute('content').ifNotReturn().run();
    },
    uiInjection($c) {
      return $c.querySelector('.post-title h1').uiAfter().run();
    },
  },
  list: {
    elementsSelector($c) {
      return $c.querySelectorAll('ul.row-content-chapter li').run();
    },
    elementUrl($c) {
      return $c.find('a.chapter-name').getAttribute('href').urlAbsolute().run();
    },
    elementEp($c) {
      return $c.find('a.chapter-name').text().regex('(\\d+(?:\\.\\d+)?)', 1).number().run();
    },
  },
  lifecycle: {
    setup($c) {
      return $c.addStyle(require('./style.less?raw').toString()).run();
    },
    ready($c) {
      return $c.detectURLChanges($c.trigger().run()).domReady().trigger().run();
    },
  },
};

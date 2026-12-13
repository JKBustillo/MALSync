import { pageInterface } from '../pageInterface';

export const tmofans: pageInterface = {
  name: 'tmofans',
  domain: 'https://zonatmo.org',
  languages: ['Spanish'],
  type: 'manga',
  isSyncPage(url) {
    return Boolean(j.$('#chapterSelect').length);
  },
  isOverviewPage(url) {
    return Boolean(utils.urlPart(url, 3) === 'library' && utils.urlPart(url, 6));
  },
  sync: {
    getTitle(url) {
      return j.$('.reader-header-inner .btn-rh').first().text().trim();
    },
    getIdentifier(url) {
      return tmofans.overview!.getIdentifier(tmofans.sync.getOverviewUrl(url));
    },
    getOverviewUrl(url) {
      const path = j.$('.reader-header-inner .btn-rh').first().attr('href');
      return path ? utils.absoluteLink(path, tmofans.domain) : '';
    },
    getEpisode(url) {
      return chapter(j.$('#chapterSelect option:selected').text());
    },
    nextEpUrl(url) {
      const next = j.$('#chapterSelect option:selected').next('option').attr('value');
      return next ? utils.absoluteLink(next, tmofans.domain) : '';
    },
    readerConfig: [
      {
        current: {
          mode: 'text',
          selector: '#page-counter',
          regex: '(\\d+) /',
          group: 1,
        },
        total: {
          mode: 'text',
          selector: '#page-counter',
          regex: '/ (\\d+)',
          group: 1,
        },
      },
    ],
  },
  overview: {
    getTitle(url) {
      return j.$('h1.zt-hd__title').first().text().trim();
    },
    getIdentifier(url) {
      return utils.urlPart(url, 6) || '';
    },
    uiSelector(selector) {
      j.$('main .container').first().prepend(j.html(selector));
    },
    list: {
      offsetHandler: false,
      elementsSelector() {
        return j.$('.element-chapters .upload-link');
      },
      elementUrl(selector) {
        const link = selector.find('.chapter-detail a[href*="view_uploads"]').first().attr('href');
        return link ? utils.absoluteLink(link, tmofans.domain) : '';
      },
      elementEp(selector) {
        return Number(selector.attr('data-chapter-number'));
      },
    },
  },
  init(page) {
    api.storage.addStyle(
      require('!to-string-loader!css-loader!less-loader!./style.less').toString(),
    );
    j.$(document).ready(function () {
      page.handlePage();
    });
  },
};

function chapter(text: string): number {
  const match = text.match(/Cap(?:[íi]tulo|\.)?\s*(\d+)/i);
  return match ? Number(match[1]) : NaN;
}

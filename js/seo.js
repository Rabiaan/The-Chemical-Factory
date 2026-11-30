(function () {
  'use strict';

  var cfg = window.TCF_SITE;
  if (!cfg || !cfg.url) return;

  var site = cfg.url.replace(/\/$/, '');
  var legacy = 'https://the-chemical-factory.vercel.app';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function scrub(value) {
    return String(value || '').split('#')[0].replace(legacy, site);
  }

  function abs(path) {
    if (!path) return site + '/';
    if (/^https?:\/\//i.test(path)) return scrub(path);
    return site + '/' + String(path).replace(/^\/+/, '');
  }

  function pageUrl() {
    return window.location.href.split('#')[0];
  }

  function normalizeMeta() {
    $$('link[rel="canonical"], meta[property="og:url"]').forEach(function (el) {
      el.setAttribute('content', pageUrl());
    });
    $$('meta[property="og:image"], meta[name="twitter:image"]').forEach(function (el) {
      el.setAttribute('content', abs(el.getAttribute('content')));
    });
  }

  function addLd(id, data) {
    if ($('#' + id)) return;
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    document.head.appendChild(script);
  }

  function enrichLocalBusiness() {
    $$('script[type="application/ld+json"]').forEach(function (script) {
      var data;
      try { data = JSON.parse(script.textContent); } catch (err) { return; }
      if (!data || data['@type'] !== 'LocalBusiness') return;

      data['@id'] = site + '/#business';
      data.url = site + '/';
      data.name = cfg.name;
      data.image = abs(cfg.logo);
      data.logo = abs(cfg.logo);
      data.email = cfg.email;
      data.telephone = cfg.phone;
      data.currenciesAccepted = 'PKR';
      data.priceRange = 'PKR';
      data.openingHours = 'Mo-Sa 08:00-18:00';
      data.founder = { '@type': 'Person', name: 'Ubaid Ahmar', jobTitle: 'Chief Executive Officer' };
      data.areaServed = { '@type': 'Country', name: 'Pakistan' };
      data.sameAs = [
        'https://www.instagram.com/thechemicalfactory/',
        'https://www.facebook.com/p/The-Chemical-Factory-61568350412428/'
      ];
      data.hasMap = [
        'https://www.google.com/maps/search/?api=1&query=Plot+99-C+Jami+Commercial+DHA+Phase+7+Karachi',
        'https://www.google.com/maps/search/?api=1&query=Butt+Plaza+Broadway+Pak+Arab+Society+Lahore',
        'https://www.google.com/maps/search/?api=1&query=Nor-e-Wali+Tibi+Rd+Rahim+Yar+Khan'
      ];
      data.subOrganization = [
        {
          '@type': 'LocalBusiness',
          '@id': site + '/#karachi',
          name: 'The Chemical Factory - Karachi',
          telephone: cfg.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Office #1, Plot #99-C, Street #11, Jami Commercial, DHA Phase VII',
            addressLocality: 'Karachi',
            addressCountry: 'PK'
          }
        },
        {
          '@type': 'LocalBusiness',
          '@id': site + '/#lahore',
          name: 'The Chemical Factory - Lahore',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Office#1, 1st floor Butt Plaza, near Broadway, Pak Arab Society',
            addressLocality: 'Lahore',
            addressCountry: 'PK'
          }
        },
        {
          '@type': 'LocalBusiness',
          '@id': site + '/#rahim-yar-khan',
          name: 'The Chemical Factory - Rahim Yar Khan',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Office no.04, Street 01, Main Nor-e-Wali Tibi Rd',
            addressLocality: 'Rahim Yar Khan',
            addressCountry: 'PK'
          }
        }
      ];
      script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    });
  }

  function addSiteData() {
    if (document.body.dataset.page !== 'home') return;
    addLd('tcf-organization', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': site + '/#organization',
      name: cfg.name,
      url: site + '/',
      logo: { '@type': 'ImageObject', '@id': site + '/#logo', url: abs(cfg.logo) },
      email: cfg.email,
      telephone: cfg.phone,
      sameAs: [
        'https://www.instagram.com/thechemicalfactory/',
        'https://www.facebook.com/p/The-Chemical-Factory-61568350412428/'
      ]
    });
    addLd('tcf-website', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': site + '/#website',
      url: site + '/',
      name: cfg.name,
      inLanguage: 'en-PK',
      publisher: { '@id': site + '/#organization' }
    });
  }

  function addBreadcrumbs() {
    var nodes = $$('.page-crumbs__list .page-crumbs__item');
    if (!nodes.length) return;

    var items = nodes.map(function (li, i) {
      var link = li.querySelector('a');
      return {
        '@type': 'ListItem',
        position: i + 1,
        name: li.textContent.replace(/\s+/g, ' ').trim(),
        item: link ? abs(link.getAttribute('href')) : pageUrl()
      };
    }).filter(function (item) { return item.name; });

    if (!items.length) return;
    addLd('tcf-breadcrumbs', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items
    });
  }

  function addFaq() {
    if (document.body.dataset.page !== 'home') return;
    var nodes = $$('.faq-item');
    if (!nodes.length) return;

    var mainEntity = nodes.map(function (item) {
      var q = $('.faq-item__q span', item);
      var a = $('.faq-item__a p', item) || $('.faq-item__a', item);
      return {
        '@type': 'Question',
        name: q ? q.textContent.replace(/\s+/g, ' ').trim() : '',
        acceptedAnswer: {
          '@type': 'Answer',
          text: a ? a.textContent.replace(/\s+/g, ' ').trim() : ''
        }
      };
    }).filter(function (entry) { return entry.name && entry.acceptedAnswer.text; });

    if (!mainEntity.length) return;
    addLd('tcf-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': site + '/#faq',
      mainEntity: mainEntity
    });
  }

  function addProduct() {
    var p = window.TCF_CURRENT_PRODUCT;
    if (!p) return;
    addLd('tcf-product', {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      sku: p.id,
      description: p.description,
      category: p.categoryLabel,
      image: [abs(p.image)],
      url: pageUrl(),
      brand: { '@type': 'Brand', name: cfg.name }
    });
  }

  normalizeMeta();
  enrichLocalBusiness();
  addSiteData();
  addBreadcrumbs();
  addFaq();
  addProduct();
})();

(() => {
  const ownedDomains = new Set([
    'cafe-sativa.com', 'concrete-rose.world', 'bijadi.net', 'faithfully-faded.com',
    'hoeonline.us', 'wanderlustfashionstore.com', 'versealkemist.net',
  ]);

  function destination(href, campaign, item) {
    const url = new URL(href, location.href);
    if (url.protocol !== 'https:' || !ownedDomains.has(url.hostname.replace(/^www\./, ''))) return url.href;
    const parameters = {
      utm_source: 'tru_skool_mall',
      utm_medium: 'referral',
      utm_campaign: campaign,
      utm_content: item,
    };
    for (const [key, value] of Object.entries(parameters)) {
      if (!url.searchParams.has(key)) url.searchParams.set(key, value);
    }
    return url.href;
  }

  window.MallReferrals = { destination };
})();

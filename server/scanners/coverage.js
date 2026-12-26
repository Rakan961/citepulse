// Zero is a transport sentinel. A real HTTP response (including 404) is evidence.
export function requireHome(response) {
  if (!response?.statusCode) throw new Error('Homepage unavailable. Retry before scoring.');
}

export function applyCoverage(checks, { robotsRes, llmsRes, llmsFullRes, sitemapRes, securityTxtRes }) {
  const sources = [
    [robotsRes, ['geo_oai_searchbot','geo_perplexity_claude','geo_citation_coverage']],
    [llmsRes, ['geo_llms_txt','geo_llms_links']],
    [llmsFullRes, ['geo_llms_full']],
    [sitemapRes, ['seo_sitemap_xml']],
    [securityTxtRes, ['sec_security_txt']]
  ];
  for (const [response, ids] of sources) {
    if (response?.statusCode) continue;
    for (const check of checks) {
      if (ids.includes(check.id)) Object.assign(check, {
        status: 'unknown', points: 0, maxPoints: 0,
        value: 'No HTTP response', recommendation: 'Retry before drawing conclusions.'
      });
    }
  }
}

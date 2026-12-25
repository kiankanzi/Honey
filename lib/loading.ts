/**
 * Runs in the page before anything is painted, and decides whether the loading screen shows: when the
 * site is opened or reloaded, not when moving inside it or going back, and never in the admin area.
 * If the site's own code never arrives, the screen gives way by itself.
 *
 * It also marks a page that was opened with filters in its address: see components/store/address.tsx.
 */
export const showLoader = `(function(){try{if(/[?&](category|colour|price|stock|q|sort|for|taste|texture|time)=/.test(location.search))document.documentElement.dataset.asked="";var n=performance.getEntriesByType("navigation")[0],t=n?n.type:"navigate",d=document.documentElement;if(/^\\/(en\\/)?admin(\\/|$)/.test(location.pathname)||t=="back_forward"||t=="navigate"&&document.referrer.indexOf(location.origin+"/")==0)return;d.dataset.loading="";setTimeout(function(){delete d.dataset.loading},12000)}catch(e){}})()`;

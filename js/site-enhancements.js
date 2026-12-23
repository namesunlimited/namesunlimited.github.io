/* Site-wide navigation and name tools. No external dependencies or data transfer. */
(function () {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const button = (text, fn) => { const b = el('button', text, 'btn nu-btn'); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const notice = el('div', '', 'nu-notice'); notice.setAttribute('role','status'); notice.setAttribute('aria-live','polite');
  let noticeTimer;
  function notify(text) { notice.textContent = text; notice.classList.add('nu-visible'); clearTimeout(noticeTimer); noticeTimer = setTimeout(() => notice.classList.remove('nu-visible'), 3500); }
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) { try { await navigator.clipboard.writeText(text); return; } catch (_) {} }
    const a = el('textarea'); a.value = text; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; a.setAttribute('readonly',''); const prior = document.activeElement; document.body.append(a); a.select();
    let copied = false; try { copied = document.execCommand('copy'); } catch (_) {} a.remove(); if (prior && prior.focus) prior.focus(); if (!copied) throw Error('Clipboard unavailable');
  }
  function copyError() { notify('Copy unavailable. Select the name and copy manually.'); }
  window.NU = { copyText, copyError };
  function copy(text) { if (!text) return notify('No names selected.'); copyText(text).then(() => notify('Copied to clipboard.')).catch(copyError); }
  function download(names, format, filename) {
    if (!names.length) return notify('No names to download.');
    const csv = format === 'csv';
    const cell = s => '"' + (/^[\s]*[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g,'""') + '"';
    const body = csv ? '\uFEFFName\r\n' + names.map(cell).join('\r\n') : names.join('\n');
    const url = URL.createObjectURL(new Blob([body], {type:csv?'text/csv;charset=utf-8':'text/plain;charset=utf-8'}));
    const a = el('a'); a.href=url; a.download=filename+'.'+format; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url), 1000);
  }
  const read = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : fallback; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const storageNotice = () => notify('Browser storage is unavailable. Changes will last only for this visit.');
  function setupSearch() {
    const header = $('.site-header .container'); if (!header) return;
    const wrap = el('details','','nu-site-search'); const summary = el('summary','Search site'); wrap.append(summary);
    const panel=el('div','','nu-search-panel'); const input=el('input'); input.type='search'; input.placeholder='Find a generator or guide'; input.setAttribute('aria-label','Search generators and guides');
    const result=el('ul','','nu-search-results'); const status=el('p'); status.setAttribute('role','status'); panel.append(input,status,result); wrap.append(panel); header.append(wrap);
    function render() {
      const words=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean); result.replaceChildren();
      const entries=(window.NU_SITE_INDEX||[]).filter(x=>words.every(w=>(x.title+' '+x.description).toLowerCase().includes(w))).sort((a,b)=>Number(!a.title.toLowerCase().includes(input.value.trim().toLowerCase()))-Number(!b.title.toLowerCase().includes(input.value.trim().toLowerCase())));
      status.textContent=words.length?`${entries.length} matching pages`:'Browse generators and guides';
      entries.slice(0,words.length?20:8).forEach(x=>{const li=el('li'), a=el('a',x.title);a.href=x.url;li.append(a);result.append(li);});
    }
    input.addEventListener('input',render);wrap.addEventListener('toggle',()=>{if(wrap.open){render();input.focus();}});
    wrap.addEventListener('keydown',e=>{if(e.key==='Escape'){wrap.open=false;summary.focus();}});
    document.addEventListener('click',e=>{if(wrap.open&&!wrap.contains(e.target))wrap.open=false;});
  }
  function setupMobileNav() {
    const nav=$('.site-header .main-nav'); if(!nav)return;
    const toggle=button('Menu',()=>{const open=toggle.getAttribute('aria-expanded')!=='true'; toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('nu-open',open);});
    toggle.classList.add('nu-menu-toggle'); nav.id=nav.id||'nu-main-navigation';toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded','false');nav.before(toggle);nav.classList.add('nu-responsive');
    nav.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('nu-open');toggle.setAttribute('aria-expanded','false');toggle.focus();}});
  }
  function setupResults(grid) {
    // Fake identities retain their existing profile shortlist and export features.
    if(grid.id==='resultsGrid' && location.pathname.includes('fake-name-generator')) return;
    if(grid.id==='resultsGrid' && document.getElementById('favoritesBar')) return;
    const pageKey=(document.querySelector('link[rel=canonical]')?.href||location.pathname); const key='nu-tools-v1:'+pageKey;
    let favorites=read(key+':favorites',[]).filter(x=>typeof x==='string').slice(0,500);
    let history=read(key+':history',[]).filter(x=>x&&Array.isArray(x.names)&&typeof x.time==='string').slice(0,10);
    const area=el('section','','nu-tools');area.setAttribute('aria-label','Name shortlist and result filters');grid.before(area);
    const heading=el('h2','Name tools');area.append(heading);
    const filters=el('div','','nu-filters');
    function field(label,type,placeholder){const l=el('label',label),i=el('input');i.type=type;i.placeholder=placeholder||'';l.append(i);filters.append(l);return i;}
    const starts=field('Starts with','text','e.g. A');starts.maxLength=20;
    const max=field('Maximum characters','number','Any');max.min='1';max.max='200';
    const query=field('Contains','search','Filter results');
    const count=el('p','','nu-count');count.setAttribute('role','status');
    const actions=el('div','','nu-actions');
    function names(){return Array.from(grid.children).map(row=>({row,name:(row.querySelector('.nm,.main-name')?.textContent||'').trim()})).filter(x=>x.name);}
    function visible(){return names().filter(x=>!x.row.hidden).map(x=>x.name);}
    function filter(){const start=starts.value.trim().toLowerCase(),q=query.value.trim().toLowerCase(),limit=Number(max.value)||Infinity;let shown=0;const all=names();for(const x of all){x.row.hidden=!(x.name.toLowerCase().startsWith(start)&&x.name.toLowerCase().includes(q)&&Array.from(x.name).length<=limit);if(!x.row.hidden)shown++;}count.textContent=`${shown} of ${all.length} displayed names match filters`;}
    [starts,max,query].forEach(i=>i.addEventListener('input',filter));
    actions.append(button('Reset filters',()=>{starts.value=max.value=query.value='';filter();}),button('Copy shown names',()=>copy(visible().join('\n'))),button('TXT',()=>download(visible(),'txt','names')),button('CSV',()=>download(visible(),'csv','names')));
    actions.append(button('Share shown names',async()=>{const text=visible().join('\n');if(!text)return notify('No names to share.');if(navigator.share){try{await navigator.share({title:'Names Unlimited shortlist',text});return;}catch(e){if(e.name==='AbortError')return;}}copy(text);}));
    const saved=el('details','','nu-details');const savedTitle=el('summary');const savedList=el('ul','','nu-saved-list');const savedActions=el('div','','nu-actions');
    savedActions.append(button('Copy saved',()=>copy(favorites.join('\n'))),button('Download saved',()=>download(favorites,'txt','saved-names')),button('Clear saved',()=>{favorites=[];if(!write(key+':favorites',favorites))storageNotice();updateSaved();decorate();}));saved.append(savedTitle,savedActions,savedList);
    const hist=el('details','','nu-details');const histTitle=el('summary');const histList=el('ul','','nu-history-list');hist.append(histTitle,button('Clear history',()=>{history=[];if(!write(key+':history',history))storageNotice();updateHistory();}),histList);
    const info=el('p','Shortlists and recent batches stay in this browser. Recent history keeps up to 10 batches (first 100 names each). Clear them at any time.','nu-help');
    area.append(filters,actions,count,saved,hist,info);
    function toggleFavorite(name){const i=favorites.indexOf(name);if(i>=0)favorites.splice(i,1);else{if(favorites.length>=500)return notify('Your shortlist is full (500 names).');favorites.push(name);}if(!write(key+':favorites',favorites))storageNotice();updateSaved();decorate();}
    function updateSaved(){savedTitle.textContent=`Saved names (${favorites.length})`;savedList.replaceChildren();favorites.forEach(n=>{const li=el('li');li.append(el('span',n),button('Remove',()=>toggleFavorite(n)));savedList.append(li);});}
    function updateHistory(){histTitle.textContent=`Generation history (${history.length})`;histList.replaceChildren();history.forEach(h=>{const li=el('li'),label=el('span',`${new Date(h.time).toLocaleString()} · ${h.names.length} saved names`);li.append(label,button('Copy batch',()=>copy(h.names.join('\n'))),button('Download',()=>download(h.names,'txt','name-history')));histList.append(li);});}
    function decorate(){for(const x of names()){
      let fav=x.row.querySelector('.nu-save');if(!fav){fav=button('Save',e=>{e.stopPropagation();toggleFavorite(x.name);});fav.classList.add('nu-save');x.row.append(fav);}
      fav.textContent=favorites.includes(x.name)?'★':'☆';fav.setAttribute('aria-label',(favorites.includes(x.name)?'Remove ':'Save ')+x.name);fav.setAttribute('aria-pressed',String(favorites.includes(x.name)));
      const existing=x.row.querySelector('.copy-btn');if(existing){existing.setAttribute('aria-label','Copy '+x.name);existing.type='button';}
      else if(!x.row.querySelector('.nu-copy')){const b=button('Copy',e=>{e.stopPropagation();copy(x.name);});b.classList.add('nu-copy');b.setAttribute('aria-label','Copy '+x.name);x.row.append(b);}
    }filter();}
    const observer=new MutationObserver(decorate);observer.observe(grid,{childList:true});
    let timer;document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.matches('[data-generate],#gnGen,[onclick^="generate"], [onclick^="generateFantasy"]'))return;clearTimeout(timer);timer=setTimeout(()=>{const batch=names().map(x=>x.name).slice(0,100);if(!batch.length)return;history.unshift({time:new Date().toISOString(),names:batch});history=history.slice(0,10);if(!write(key+':history',history))storageNotice();updateHistory();},0);});
    updateSaved();updateHistory();decorate();
  }
  function init(){document.body.append(notice);setupMobileNav();setupSearch();document.querySelectorAll('.names-grid,[data-name-list]').forEach(setupResults);document.querySelectorAll('.toast-popup').forEach(n=>{n.setAttribute('role','status');n.setAttribute('aria-live','polite');});document.querySelectorAll('[data-type],[data-gender]').forEach(b=>{if(b.tagName==='BUTTON'){b.setAttribute('aria-pressed',String(b.classList.contains('is-on')));new MutationObserver(()=>b.setAttribute('aria-pressed',String(b.classList.contains('is-on')))).observe(b,{attributes:true,attributeFilter:['class']});}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

// The same record is used by the model, searchable reference and reading directory.
// Do not infer a claim from a link elsewhere in the same domain.
export function attachFieldNotes(concepts, sources, reviews) {
  const byId = new Map(concepts.map(c => [c.id,c]));
  const refs = new Set(sources.map(s => s.id));
  for (const review of reviews) for (const source of review.NEW_SOURCES || []) {
    if (refs.has(source.id)) throw Error('Repeated source '+source.id);
    sources.push(source);
    refs.add(source.id);
  }
  for (const review of reviews) for (const [id,note] of Object.entries(review.NOTES||{})) {
    const c = byId.get(id);
    if (!c || c.field) throw Error('Unknown or repeated component '+id);
    const {observe,limit,sources:ids,summary,details,caveat,label} = note;
    if (!observe || !limit || !ids?.length || ids.some(k=>!refs.has(k))) throw Error('Incomplete field note '+id+' / '+ids);
    for (const [k,value] of Object.entries({summary,details,caveat,label})) {
      if(value!==undefined)c[k]=value;
    }
    c.field={observe,limit,sources:[...new Set(ids)]};
    c.sources=[...new Set([...c.sources,...ids])];
  }
  for (const review of reviews) for(const [id,ids] of Object.entries(review.EXTRA_CITATIONS||{})){
    const c=byId.get(id);
    if(!c?.field||!ids.length||ids.some(k=>!refs.has(k)))throw Error('Invalid additional citation for '+id);
    c.field.sources=[...new Set([...ids,...c.field.sources])];
    c.sources=[...new Set([...ids,...c.sources])];
  }
}

// Keep a single actionable citation per ID in each entry. A reference in
// the observation panel can also support the surrounding explanation.
export function additionalSources(c,ids=c.sources){
  return ids.filter(id=>!c.field?.sources.includes(id));
}

export function fieldNotes(c,escape,citations) {
  if(!c.field)return '';
  const {observe,limit,sources}=c.field;
  return `<section class="field-notes" aria-label="Engineering observations">
    <div><h4>What to trace</h4><p>${escape(observe)}</p></div>
    <div><h4>What to check</h4><p>${escape(limit)}</p></div>
    <div><h4>Sources for these notes</h4>${citations(sources)}</div>
  </section>`;
}

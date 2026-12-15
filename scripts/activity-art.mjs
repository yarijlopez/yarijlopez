function sequence(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('\n')}
const round=x=>Math.round(x*100)/100;

// Keep stacks readable on small screens and the last ripple under five seconds.
// All columns share a scale. The top block can be partially filled.
export function blockSize(days){
  return Math.ceil(Math.max(...days.map(([,count])=>count))/10);
}

export function draw({days},lang,small){
  const es=lang==='es';
  const months=(es?'ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC':'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC').split(' ');
  const W=small?360:896,H=small?212:276,base=small?141:194,margin=small?29:80;
  const step=(W-2*margin)/Math.max(1,days.length-1);
  const unit=blockSize(days);
  const peak=Math.max(...days.map(([,count])=>count));
  const cap=Math.ceil(peak/unit);
  const sx=Math.min(small ? .48 : 1,step/108);
  // Reserve space around the upper corner marks for wide labels.
  const top=small ? (peak>=100 ? 53 : 37) : 49;
  const sy=Math.min(small ? .72 : 1,(base-top)/(cap*21+15));
  const countFont=small ? Math.min(17,Math.floor(64/String(peak).length)) : 21;
  const pad=small?12:18;
  const title=es?'Commits públicos por día activo':'Public commits by active day';
  const desc=days.map(([iso,n])=>`${iso} · ${n}`).join(', ');
  let seed=93;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const stars=sequence(small?40:78,()=>{
    const x=round(random()*W),y=round(random()*(base-16));
    return `<circle cx="${x}" cy="${y}" r="${round(.38+random()**3*.94)}" opacity="${round(.14+random()*.54)}"/>`;
  });
  const cross=[[pad,pad],[W-pad,pad],[pad,H-pad],[W-pad,H-pad]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M-4 0H4M0-4V4"/>`).join('');
  const ribbon=i=>{
    const t=i/19;
    const y=(n,d)=>round((n+d*t)*base/194);
    return `M-2 ${y(64,29)} C${round(.17*W)} ${y(23,128)} ${round(.245*W)} ${y(211,-165)} ${round(.41*W)} ${y(126,-25)} S${round(.62*W)} ${y(186,13)} ${round(.75*W)} ${y(98,-48)} S${round(.93*W)} ${y(84,125)} ${W+2} ${y(47,40)}`;
  };
  const matrix=sequence(20,i=>`<path d="${ribbon(i)}" opacity="${round(.14+Math.cos(i/19*Math.PI*2)*.057)}"/>`);
  const columns=days.map(([date,n],i)=>{
    const x=days.length===1 ? W/2 : round(margin+step*i);
    const index=Number(date.slice(5,7))-1;
    const day=date.slice(-2),month=months[index];
    const ms=Math.round(110+3700*(x+64)/(W+128));
    const height=Math.ceil(n/unit);
    const blocks=sequence(height,j=>`<g transform="translate(0 ${-21*j})">
        <g class="block" style="animation-delay:${ms-220+76*j}ms">
          <use xlink:href="#ice"/>
          <path class="glint" style="animation-delay:${ms+76*j}ms" d="M-37-17 0-31 37-17 0-3Z" fill="#d7faff" opacity="0"/>
        </g>
      </g>`);
    const countY=round(-(21*height+10)*sy-(small?15:22));
    const label=small?
      `<text y="38" font-size="16" fill="#ebfaff">${day}</text><text y="55" font-size="11.5" letter-spacing=".65" fill="#a0cce3">${month}</text>`:
      `<text y="58" font-size="15" letter-spacing="1.2" fill="#c7e2f3">${es?day+' '+month:month+' '+day}</text>`;
    return `<g transform="translate(${x} ${base})">
      <ellipse rx="${round(73*sx)}" ry="${round(38*sy)}" fill="url(#aura)" opacity=".74"/>
      <ellipse class="ring" style="animation-delay:${ms-70}ms" rx="${round(52*sx)}" ry="${round(22*sy)}" stroke="#87dcff" stroke-width="1.1" fill="none" opacity="0"/>
      <g transform="scale(${round(sx)} ${round(sy)})">
        <path d="M-49 2 0-17 49 2 0 21Z" fill="#081626" stroke="#548cab" stroke-width="1"/>
        <path d="M-41 2 0-14 41 2 0 18Z" fill="none" stroke="#93dfff" stroke-width=".75"/>
        ${blocks}
      </g>
      <g transform="translate(0 ${countY})">
        <path d="M0 ${small?4:6}V${small?10:15}" stroke="#8dcbed" stroke-width="1" />
        <g class="readout" style="animation-delay:${ms+76*height}ms">
          <text fill="#daf5ff" font-size="${countFont}" font-weight="600">${n}</text>
        </g>
      </g>
      <path stroke="#5287ab" d="M0 ${small?17:27}v${small?4:7}"/>
      ${label}
    </g>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="name description">
<title id="name">${title}</title>
<desc id="description">${desc}</desc>
<style>
  @media (prefers-reduced-motion: no-preference){
    .block{animation:lift .96s cubic-bezier(.32,0,.22,1) both}
    .glint{animation:lit .87s ease-out both}
    .ring{animation:pulse 1.06s ease-out both}
    .readout{animation:focus .78s ease-out both}
    .beam{animation:beam 3.7s .11s linear both}
    .stream{animation:stream 4.8s ease-in-out both}
    .dust{animation:drift 4.78s ease-in-out both}
  }
  #still:target~g *{animation:none}
  @keyframes lift{0%{transform:translateY(0);opacity:.82}40%{transform:translateY(-8px);opacity:1}100%{transform:translateY(0);opacity:1}}
  @keyframes lit{0%,100%{opacity:0}30%{opacity:.87}}
  @keyframes pulse{0%{transform:scale(.68);opacity:0}30%{opacity:.88}100%{transform:scale(1.5);opacity:0}}
  @keyframes focus{0%,100%{transform:translateY(0)}38%{transform:translateY(-4px)}}
  @keyframes beam{0%{transform:translateX(-64px);opacity:0}9%,91%{opacity:1}100%{transform:translateX(${W+64}px);opacity:0}}
  @keyframes stream{0%{stroke-dashoffset:22;opacity:0}15%,85%{opacity:.76}100%{stroke-dashoffset:-104;opacity:0}}
  @keyframes drift{0%,100%{opacity:.72;transform:translateY(0)}55%{opacity:1;transform:translateY(-4px)}}
</style>
<defs>
  <radialGradient id="space" cx=".49" cy=".61" r=".68"><stop stop-color="#112e47"/><stop offset=".56" stop-color="#091928"/><stop offset="1" stop-color="#040b14"/></radialGradient>
  <radialGradient id="aura"><stop stop-color="#b7f6ff"/><stop offset=".25" stop-color="#5dd0ff" stop-opacity=".53"/><stop offset="1" stop-color="#2182d9" stop-opacity="0"/></radialGradient>
  <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
  <mask id="fade"><rect y="${base-84}" width="${W}" height="124" fill="url(#floor)"/></mask>
  <pattern id="mesh" width="84" height="32" patternUnits="userSpaceOnUse"><path d="M0 0L84 32M0 32L84 0" fill="none" stroke="#7bb6da" stroke-width=".55"/></pattern>
  <pattern id="etch" width="14" height="5.3" patternUnits="userSpaceOnUse"><path d="M0 0L14 5.3M0 5.3L14 0" stroke="#c3f2ff" stroke-width=".55" fill="none"/></pattern>
  <linearGradient id="top" x2=".98" y2=".37"><stop stop-color="#1a5079"/><stop offset=".66" stop-color="#4d99bf"/><stop offset="1" stop-color="#c6f6ff"/></linearGradient>
  <linearGradient id="left"><stop stop-color="#5289a8"/><stop offset=".23" stop-color="#214d70"/><stop offset=".9" stop-color="#0c2237"/><stop offset="1" stop-color="#34688f"/></linearGradient>
  <linearGradient id="right"><stop stop-color="#4faad0"/><stop offset=".5" stop-color="#2b6386"/><stop offset="1" stop-color="#87dcff"/></linearGradient>
  <linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="-88" x2="0"><stop stop-color="#60cfff" stop-opacity="0"/><stop offset=".94" stop-color="#acfbff"/><stop offset="1" stop-color="white"/></linearGradient>
  <g id="ice" stroke-linejoin="round">
    <path d="M-37-17V-1L0 13V-3Z" fill="url(#left)" stroke="#77bfe9"/>
    <path d="M0-3V13L37-1V-17Z" fill="url(#right)" stroke="#b4edff"/>
    <path d="M-37-17L0-31 37-17 0-3Z" fill="url(#top)" stroke="#c5f4ff" stroke-width="1.35"/>
    <path d="M-35-17L0-30 35-17 0-4Z" fill="url(#etch)" opacity=".57"/>
    <path d="M-32-17L0-29 32-17 0-5Z" stroke="#ddfaff" stroke-width=".7" fill="none" opacity=".67"/>
    <path d="M-35-4L0 9 35-4M-36-14L0 0 36-14" fill="none" stroke="#93e2ff" opacity=".58" stroke-width=".85"/>
    <path d="M7-6L37-17V-12" stroke="#f0feff" fill="none" stroke-width="1.6"/>
    <path d="M-32-12L-32-3M-29-11V-2M-26-10V-1" stroke="#9fdaff" opacity=".52"/>
  </g>
  <clipPath id="panel"><rect width="${W}" height="${H}" rx="12"/></clipPath>
</defs>
<g id="still"/>
<g clip-path="url(#panel)" font-family="ui-monospace,Consolas,'Liberation Mono',monospace" text-anchor="middle">
  <rect width="${W}" height="${H}" fill="url(#space)"/>
  <g class="dust" fill="#c3eefe">${stars}</g>
  <g stroke="#71b6db" stroke-width=".82" fill="none">${matrix}
    <path class="stream" d="${ribbon(5)}" pathLength="100" stroke="#98e0ff" stroke-width="1.45" opacity="0" stroke-dasharray="11 115"/>
    <path class="stream" d="${ribbon(16)}" pathLength="100" stroke="#c4f4ff" stroke-width="1.1" opacity="0" stroke-dasharray="4 122"/>
  </g>
  <rect width="${W}" height="${H}" fill="url(#mesh)" mask="url(#fade)" opacity=".29"/>
  <g transform="translate(0 ${base})">
    <path stroke="#6facd0" d="M0 0H${W}"/>
    <g class="beam" opacity="0"><ellipse rx="56" ry="44" fill="url(#aura)"/><path d="M-88 0H0" stroke="url(#ray)" stroke-width="3.4"/><circle r="3" fill="#f6feff"/></g>
  </g>
  ${columns}
  <g fill="none" stroke="#76aaca" opacity=".55">${cross}</g>
  <rect x=".5" y=".5" width="${W-1}" height="${H-1}" rx="11.5" fill="none" stroke="#427299" stroke-opacity=".6"/>
</g>
</svg>\n`;
}

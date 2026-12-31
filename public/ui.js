const glyphs={gear:'M9 4 10 2h4l1 2 2 1 2-.1 2 3.5-1 2V14l1 2-2 3.3-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3L3 16l1-2v-4L3 8l2-3.3 2 .3Z M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0',search:'M15 15l6 6 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',panel:'M4 3.8h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1v-14q0-1 1-1 M9 4v16',arrow:'M4 12h16m-7-7 7 7-7 7',up:'M5 19 19 5M6 5h13v13',prev:'M20 12H4l7-7M4 12l7 7',close:'M5 5l14 14M19 5 5 19',menu:'M3 6h18M3 12h18M3 18h18',flame:'M12 22c-5 0-8-3.5-8-8 0-3 1.2-5 3-7-.1 3 1.4 4 2 4C12 8 13 5 12 2c5 3 8 8 8 12 0 4.5-3 8-8 8Zm0 0c-6-2-2-6 0-8 0 2 5 5 0 8',pulse:'M2 12h5l3-9 4 18 3-9h5',rad:'M12 2 21 7v10l-9 5-9-5V7L12 2Zm0 0v10m9-5-9 5m9 5-9-5m0 10V12l-9 5m9-5L3 7m9-1 6 3-3 6-7 1-2-8 6-2',right:'M9 6l6 6-6 6',shop:'M4 11v10h16V11M2 9l2-6h16l2 6c0 4-5 4-5 0 0 4-5 4-5 0 0 4-5 4-5 0 0 4-5 4-5 0ZM9 21v-6h6v6',trend:'M2 5l8 8 4-4 8 8m0-7v7h-7',more:'M5 12h.3m6.6 0h.3m6.6 0h.3',undo:'M3 12a9 9 0 1 0 3-7L3 8m0-6v6h6'}
function icon(name, className = "") {
  if (glyphs[name]) return `<svg class="icon ${className}" aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[name]}"/></svg>`;
  return `<svg class="icon ${className}" aria-hidden="true"><use href="./assets/icons.svg?v=web9#${name}"></use></svg>`;
}
function ring(value, total, label) {
  const fraction = Math.max(0, Math.min(100, value / total * 100));
  return `<span class="lesson-ring" role="img" aria-label="${label}">
    <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring-track" cx="50" cy="50" r="42"/>
    <circle class="ring-ink" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${fraction} 100" opacity="${value ? 1 : 0}" transform="rotate(-90 50 50)"/></svg>
    <span aria-hidden="true"><b>${value}</b><small>/${total}</small></span>
  </span>`;
}

export { icon, ring };

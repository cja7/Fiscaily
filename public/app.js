import {track} from './metrics.js?v=s8';
import { bindPractice, validate, resultCard } from "./practice.js?v=s8";
import { dayAt, challengeNumber, lessonFor } from "./data.js?v=s8";
import { treePage, bindTree, glossaryPage, topics, bindPreviews } from "./course.js?v=s8";
import { showSettings } from "./settings.js?v=s8";
import { setupAccount, storageKey, readState, synchronize, displayName } from "./account.js?v=s8";

import { dailyPage } from './pages.js?v=s8';
import { shell, selectNav, transition, enter, toast, badges } from './shell.js?v=s8';
import { casePage, reviewPage } from './case-view.js?v=s8';
import { caseFor, practiceCases, launchDay } from './cases.js?v=s8';
import { showDashboard, bookmark, shelf } from './dashboard.js?v=s8';

const main=document.getElementById('main');
const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)');
let storageAvailable=true;
const state=readState();
function reloadState() {
  for(const key of Object.keys(state))delete state[key];
  Object.assign(state,readState());
}
let today=dayAt();
let route=getRoute();
let navigationSequence=0;
shell(()=>today);
function changeEntry(day, change) {
  if (storageAvailable) Object.assign(state,readState());
  const entry = state[day] ?? {tries: 0};
  state[day] = {...entry, ...change(entry)};
  const updated=state[day];
  track(day,entry,updated);
  if (!entry.play && updated.play) updated.started=today;
  if (!entry.done && updated.done) updated.finished=today;
  if (entry.saved!==updated.saved) updated.marked=Date.now();
  try {
    localStorage.setItem(storageKey(), JSON.stringify(state));
    synchronize();
  }
  catch { storageAvailable = false; }
  badges(today,state);
  return state[day];
}

function getRoute() {
  const hash=location.hash.slice(1);
  const tree=/^tree(?:\/(\d+))?$/.exec(hash);
  if(tree) return {tab:'tree',day:topics[Number(tree[1])] ? Number(tree[1]) : 0};
  const number=/^skill\/(\d+)$/.exec(hash);
  if(number && +number[1]<=today) return {tab:'skills',day:+number[1]};
  if(hash==='skills'||hash==='daily') {
    return {tab:'skills',day:today,key:today>=launchDay?'c'+today:undefined};
  }
  const retry=/^review\/(c\d{1,6})\/(\d)$/.exec(hash);
  if(retry){
    const item=caseFor(retry[1]), index=+retry[2];
    if(item?.steps[index] && (item.day==null||item.day<=today) && (state[item.key]?.missed & (1<<index)))
      return {tab:'review',day:item.day??today,key:item.key,index};
    return {tab:'review',day:today};
  }
  if(hash.startsWith('challenge/')) {
    const id=hash.slice(10);
    const item=practiceCases.find(item=>item.id===id)||caseFor(id);
    if(item && (item.day==null||item.day<=today)) return {tab:'skills',day:item.day??today,key:item.key};
  }
  return {tab:['glossary','archive','bookmarks','review','settings'].includes(hash)?hash:'home',day:today};
}
let closePreview;
function render(replay=false) {
  closePreview?.();
  closePreview=undefined;
  main.onpointerdown=main.onkeydown=null;
  main.dataset.page=route.tab;
  selectNav(route.tab);
  badges(today,state);
  if(route.tab==='home') {
    showDashboard(main,today,state,displayName());
    updateClock();
  } else if(route.tab==='settings') {
    showSettings(main);
  } else if(route.tab==='tree') {
    main.innerHTML=treePage(state,route.day);
    bindTree(main,route.day,state,changeEntry,render);
  } else if(route.tab==='glossary') {
    main.innerHTML=glossaryPage();
    main.querySelector('input').oninput=e=>{
      const term=e.target.value.trim().toLowerCase();
      for(const row of main.querySelectorAll('details')) row.hidden=!row.textContent.toLowerCase().includes(term);
      main.querySelector('.glossary > p').hidden=!!main.querySelector('details:not([hidden])');
    };

  } else if(route.tab==='review') {
    if(route.key && (state[route.key]?.missed & (1<<route.index)))casePage(main,caseFor(route.key),state,changeEntry,enter,route.index);
    else reviewPage(main,state,today);
  } else if(route.key) {
    casePage(main,caseFor(route.key),state,changeEntry,enter);
  } else if(route.tab==='skills') {
    main.innerHTML=dailyPage(route.day,today,state,replay);
    bindPractice(main,lessonFor(route.day));
  } else shelf(main,route.tab==='bookmarks',today,state);
  if(route.tab==='home'||route.tab==='tree')closePreview=bindPreviews(main);
  const title=route.tab==='skills'&&!route.key?lessonFor(route.day).title:route.tab==='home'?'One finance skill a day':main.querySelector('h1').textContent;
  document.title=title+' · Fiscaily';
}
function dismissPreview() { closePreview?.(); }
window.addEventListener('scroll',dismissPreview,{passive:true});
window.addEventListener('resize',dismissPreview);

function navigate() {
  const sequence=++navigationSequence;
  const next=getRoute();
  if(next.tab===route.tab&&next.day===route.day&&next.key===route.key&&next.index===route.index){selectNav(next.tab);return}
  const view=main.querySelector('.viewport');
  if(next.tab==='tree'&&route.tab==='tree'&&view) {
    const {scrollTop,scrollLeft}=view;
    const width=view.firstElementChild.style.width;
    route=next;
    render();
    const updated=main.querySelector('.viewport');
    updated.firstElementChild.style.width=width;
    updated.scrollTo(scrollLeft,scrollTop);
    const panel=main.querySelector('.study');
    enter(panel);
    if(innerWidth<800) panel.scrollIntoView({block:'nearest'});
    return;
  }
  const order=['home','skills','tree','review','archive','bookmarks','glossary','settings'];
  const direction=order.indexOf(next.tab)-order.indexOf(route.tab);
  closePreview?.();
  selectNav(next.tab);
  transition(()=>{
    if(sequence!==navigationSequence)return;
    route=next;
    render();
    window.scrollTo({top:0,behavior:'instant'});
    main.querySelector('h1').focus({preventScroll:true});
  },direction);
}
function refreshDay() {
  const next = dayAt();
  if (today === next) return;
  today = next;

  // Keep a lesson open across Eastern midnight. The next visit to Daily opens the new case.
  if (route.tab==='skills') {
    if(location.hash==='#skills'||location.hash==='#daily')
      history.replaceState(null,'',route.key?'#challenge/'+route.key:'#skill/'+route.day);
    badges(today,state);
    return;
  }
  route=getRoute();
  render();
}
function focusStage(selector) {
  const target = main.querySelector(selector);
  if (!target) return;
  target.focus({preventScroll: true});
  const rect = target.getBoundingClientRect();
  if (rect.bottom > innerHeight - 24 || rect.top < 0) target.scrollIntoView({block: "center", behavior: (document.documentElement.dataset.motion==='off'||reduceMotion.matches) ? "instant" : "smooth"});
}
function switchStage(replay, solved) {
  const oldHeight = main.querySelector(".practice").offsetHeight;
  const previousRing = main.querySelector(".ring-ink").getAttribute("stroke-dasharray");
  const definitionOpen = main.querySelector(".term")?.getAttribute("aria-expanded") === "true";
  render(replay);
  if (definitionOpen) main.querySelector(".term")?.click();
  const panel = main.querySelector(".practice");
  const heading = panel.querySelector("h2");
  heading.tabIndex = -1;
  if (!(document.documentElement.dataset.motion==='off'||reduceMotion.matches) && panel.animate) {
    const timing = {duration: 300, easing: "cubic-bezier(.2,.75,.25,1)"};
    panel.animate([{height:oldHeight+"px", overflow:"clip"}, {height:panel.offsetHeight+"px", overflow:"clip"}],timing);
    const ring = main.querySelector(".ring-ink");
    ring.animate([{strokeDasharray:previousRing},{strokeDasharray:ring.getAttribute("stroke-dasharray")}],timing);
    panel.classList.add(solved ? "solved" : "started");
  }
  focusStage("#practice-heading");
}
function showMistake(message, target) {
  const feedback = main.querySelector("#answer-feedback");
  feedback.textContent = message;
  if (!(document.documentElement.dataset.motion==='off'||reduceMotion.matches) && target?.animate) {
    target.animate([0,-3,2,-1,0].map(x=>({transform:"translateX("+x+"px)"})), {duration:230});
  }
  enter(feedback, 3);
}
function toggleBookmark(button) {
  const day = Number(button.dataset.bookmark);
  const entry = changeEntry(day, old => ({saved: !old.saved}));
  if (route.tab === "bookmarks" && !entry.saved) {
    const oldIndex = [...main.querySelectorAll("[data-bookmark]")].indexOf(button);
    render();
    const left = [...main.querySelectorAll("[data-bookmark]")];
    (left[Math.min(oldIndex, left.length - 1)] || main.querySelector(".empty .btn"))?.focus();
    return;
  }
  const label = entry.saved ? "Remove bookmark" : "Bookmark skill";
  button.setAttribute("aria-pressed", String(entry.saved));
  button.setAttribute("aria-label", `${label} for ${lessonFor(day).title}`);
  button.title = label;
  const words = button.querySelector("span");
  if (words) words.textContent = entry.saved ? "Bookmarked" : "Bookmark skill";
  const message = document.querySelector("#bookmark-message");
  if (message) message.textContent = entry.saved ? "Saved to your bookmarks." : "Bookmark removed.";
}
main.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button) return;

  if(button.dataset.save) {
    const key=button.dataset.save;
    const {saved}=changeEntry(key,old=>({saved:!old.saved}));
    if(route.tab==='bookmarks') {
      const filter=main.querySelector('#filter');
      const i=[...main.querySelectorAll('[data-save]')].indexOf(button);
      filter.oninput();
      const next=main.querySelectorAll('[data-save]');
      (next[i]||next[i-1]||filter).focus({preventScroll:true});
    } else {
      const template=document.createElement('template');
      template.innerHTML=bookmark(key,state);
      const updated=template.content.firstElementChild;
      button.replaceWith(updated);
      updated.focus({preventScroll:true});
    }
    toast(saved?'Saved to bookmarks':'Bookmark removed');
    return;
  }
  if (button.hasAttribute("data-bookmark")) { toggleBookmark(button); return; }
  if (button.id === "play" || button.id === "replay") {
    const replay = button.id === "replay";
    if (!replay) changeEntry(route.day, () => ({play: true}));
    switchStage(replay, false);
  }
  if (button.id === "card") {
    try {
      await resultCard(lessonFor(route.day).title, challengeNumber(route.day), state[route.day].tries);
    } catch {
      const status = main.querySelector("#share-feedback");
      if (status) status.textContent = "Couldn’t save the image. Use Copy result instead.";
    }
  }
  if (button.id === "share") {
    const entry = state[route.day];
    const message = `Fiscaily #${challengeNumber(route.day)} · Solved in ${entry.tries} ${entry.tries === 1 ? "try" : "tries"} 🟩`;
    const feedback = document.getElementById("share-feedback");
    try {
      await navigator.clipboard.writeText(message);
      feedback.textContent = "Result copied.";
    } catch { feedback.textContent = message; }
  }
});
main.addEventListener("submit", event => {
  if (event.target.id !== "answer") return;
  event.preventDefault();
  const input = document.getElementById("guess");
  if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) return;
  const value = input.valueAsNumber;
  const lesson = lessonFor(route.day);
  const issue = validate(event.target,lesson.activity);
  if (issue) {
    showMistake(issue, event.target.querySelector("fieldset"));
    return;
  }
  changeEntry(route.day, previous => previous.done ? {} : {play: true, tries: previous.tries + 1, last: value, done: value === lesson.answer});
  if (value === lesson.answer) {
    switchStage(false, true);
  } else {
    showMistake(lesson.feedback(value), input.closest(".guess-wrap, .adjust"));
    if (input.type === "number") input.select();

  }
});
document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", navigate);
window.addEventListener("storage", event => {
  if (event.key !== storageKey() && event.key !== null) return;
  const oldGuess = main.querySelector("#guess")?.value;
  const hintOpen = Boolean(main.querySelector(".hint")?.open);
  const editing = document.activeElement?.id === "guess";
  reloadState();
  if(main.querySelector('#ask') && !state[route.key]?.done) {badges(today,state);return}
  render();
  const guess = main.querySelector("#guess");
  if (guess && oldGuess !== undefined) {
    guess.value = oldGuess;
    guess.dispatchEvent(new Event("input", {bubbles:true}));
  }
  if (hintOpen && main.querySelector(".hint")) main.querySelector(".hint").open = true;
  if (editing) guess?.focus({preventScroll: true});
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshDay(); });
window.setInterval(refreshDay, 30000);
render();

function updateClock() {
  const clock=document.getElementById('countdown');
  if(!clock) return;
  const now=Date.now();
  let low=now, high=now+26*3600000;
  while(high-low>1000) {
    const middle=Math.floor((low+high)/2);
    if(dayAt(new Date(middle))===today) low=middle;
    else high=middle;
  }
  const minutes=Math.ceil((high-now)/60000);
  clock.textContent=Math.floor(minutes/60)+'h '+minutes%60+'m';
}
setInterval(updateClock,30000);
setupAccount(force=>{
  reloadState();
  if(force || route.tab!=='settings' && !main.querySelector('#answer,#tree-answer,#ask')) render();
  else badges(today,state);
});

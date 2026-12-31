import { controls, explain } from "./practice.js?v=web9";
import { challengeNumber, dateFor, dayLabel, displayAnswer, lessonFor, topicIcons } from "./data.js?v=web9";
import { icon, ring } from "./ui.js?v=web9";


function pageHead(title, subtitle, date) {
  return `<div class="page-head"><div><h1 tabindex="-1">${title}</h1><p>${subtitle}</p></div>
    <div class="date-chip">${icon("calendar")}<time datetime="${dateFor(date).toISOString().slice(0, 10)}">${dayLabel(date, {weekday: "short", month: "short", day: "numeric"})}</time></div></div>`;
}
function bookmarkButton(day, entry, compact = false) {
  const saved = Boolean(entry?.saved);
  const label = saved ? "Remove bookmark" : "Bookmark skill";
  return `<button type="button" class="${compact ? "icon-button" : "btn secondary"} bookmark-control" data-bookmark="${day}" aria-pressed="${saved}" aria-label="${label} for ${lessonFor(day).title}" title="${label}">${icon("bookmark")}${compact ? "" : `<span>${saved ? "Bookmarked" : "Bookmark skill"}</span>`}</button>`;
}
function practiceContent(lesson, entry) {
  if (entry?.done) {
    return `<div class="stage-label">${icon("check")}Practice complete</div>
      <h2 id="practice-heading" tabindex="-1">You’ve got it.</h2><p>${lesson.scenario}</p>
      <div class="worked-result"><b>${displayAnswer(lesson)}</b><span>${lesson.solution}</span></div>
      <div class="result-actions"><button type="button" class="btn primary" id="share">${icon("copy")}Copy result</button>
      <button id="card" type="button" class="btn secondary">View result card</button><button id="replay" class="btn secondary" type="button">Practice again</button><span class="note">Solved in ${entry.tries} ${entry.tries === 1 ? "try" : "tries"}</span></div><p class="feedback" id="share-feedback" role="status"></p>`;
  }
  if (entry?.play) {
    return `<div class="stage-label">${icon("target")}Apply the skill</div><h2 id="practice-heading">Your turn</h2>
      <p>${lesson.scenario}</p>${controls(lesson,entry)}`;
  }
  return `<div class="stage-label">${icon("skill")}Learn the skill</div><h2 id="practice-heading">A quick example</h2>
    <p class="example">${lesson.example}</p><button id="play" type="button" class="btn primary">${icon("play")}Try the challenge</button>`;
}
function dailyPage(day, today, state, replay = false) {
  const lesson = lessonFor(day);
  const entry = state[day];
  const stages = entry?.done ? 2 : entry?.play ? 1 : 0;
  return `${pageHead(day === today ? "Number practice" : "Number practice", "Read the idea, then try it in a fresh scenario.", day)}
    <div class="lesson-grid">
      <div class="lesson-left">
        <section class="panel lesson-summary"><div class="lesson-meta"><span class="topic-chip">${icon(topicIcons[lesson.topic])}${lesson.topic}</span><span>Challenge #${challengeNumber(day)}</span></div>
          <h2>${lesson.title}</h2>${explain(lesson)}
          ${stages > 0 ? `<details class="worked-example"><summary>${icon("skill")}Worked example${icon("chevron")}</summary><p>${lesson.example}</p></details>` : ""}</section>
        <section class="panel practice" aria-labelledby="practice-heading">${practiceContent(lesson, replay ? {play:true} : entry)}</section>
      </div>
      <aside class="panel practice-progress" aria-label="Lesson progress"><div class="panel-head"><h2>Your practice</h2><span class="metric-symbol">${icon("steps")}</span></div>
        <div class="progress-overview">${ring(stages, 2, `${stages} of two steps completed`)}<span><b>${stages === 2 ? "Completed" : stages === 1 ? "In progress" : "Ready to start"}</b><small>Lesson progress</small></span></div>
        <ol class="stage-list"><li class="${stages >= 1 ? "finished" : "current"}"><span class="stage-marker">${icon(stages >= 1 ? "check" : "skill")}</span>Learn the method</li>
        <li class="${stages === 2 ? "finished" : stages === 1 ? "current" : ""}"><span class="stage-marker">${icon(stages === 2 ? "check" : "target")}</span>Apply it yourself</li></ol>
        ${bookmarkButton(day, entry)}<span class="sr" id="bookmark-message" role="status"></span>
      </aside>
    </div>`;
}

export { dailyPage };

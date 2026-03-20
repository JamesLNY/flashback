import events from "./events.json" with { type: 'json' };

let timeline = document.getElementById("timeline");

let placeBtn = document.createElement('button');
placeBtn.innerText="Place";
placeBtn.classList.add("btn", "btn-primary");

let progressBar = document.getElementById('progress-bar');

let activeEvents = [];

let active;
let next = 2;
let points = 0;

const NUM_EVENTS = 36;

let pointsEle = document.getElementById("points");

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function shuffle(array) {
  let currentIndex = array.length;

  while (currentIndex != 0) {
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
}

shuffle(events);

function displayEvent(index, hidden=false) {
	if (index >= NUM_EVENTS) {
		progressBar.style.width = "100%";
		return;
	}
	let ele = document.createElement("div");
	ele.className = "list-group-item d-flex justify-content-between align-items-center mb-2";
	ele.id = `event-${events[index]["Order"]}`;
	ele.innerText = events[index]["Description"];
	timeline.firstElementChild.after(ele);

	activeEvents.push(events[index]["Order"]);
	activeEvents = activeEvents.sort((a, b) => {return a - b});

	progressBar.style.width = `${activeEvents.length / NUM_EVENTS * 100}%`;

	if (hidden) {
		ele.classList.add("done")
		markEvent(ele, "success");
	} else {
		active = ele;
		ele.appendChild(placeBtn);
	}
}

function markEvent(ele, color) {
	ele.classList.add(`list-group-item-${color}`);
}

function addPoints(num) {
	points += num;
	pointsEle.innerText = `Points: ${points}`;
}

new Sortable(timeline, {
	animation: 150,
	filter: '.done',
	ghostClass: 'blue-background-class',
	dragClass: "sortable-drag",
});

function flipSwap(el1, el2) {
  const r1 = el1.getBoundingClientRect();
  const r2 = el2.getBoundingClientRect();

  const parent1 = el1.parentNode;
  const next1 = el1.nextSibling === el2 ? el1 : el1.nextSibling;
  el2.parentNode.insertBefore(el1, el2);
  parent1.insertBefore(el2, next1);

  const r1New = el1.getBoundingClientRect();
  const r2New = el2.getBoundingClientRect();

  const d1 = { x: r1.left - r1New.left, y: r1.top - r1New.top };
  const d2 = { x: r2.left - r2New.left, y: r2.top - r2New.top };

  el1.animate([
    { transform: `translate(${d1.x}px, ${d1.y}px)` },
    { transform: 'translate(0, 0)' }
  ], { duration: 300, easing: 'ease-in-out' });

  el2.animate([
    { transform: `translate(${d2.x}px, ${d2.y}px)` },
    { transform: 'translate(0, 0)' }
  ], { duration: 300, easing: 'ease-in-out' });
}

async function place() {
	let element = active;
	element.removeChild(element.lastChild);
	element.classList.add("done");

	if (
		parseInt(element.previousElementSibling.id.substr(6)) < parseInt(element.id.substr(6)) &&
		parseInt(element.nextElementSibling.id.substr(6)) > parseInt(element.id.substr(6))
	) {
		addPoints(3);
		markEvent(element, "success");
	} else {
		markEvent(element, "danger");

		let id = parseInt(element.id.substr(6));
		let prev = element.previousElementSibling;
		while (parseInt(prev.id.substr(6)) > id) {
			await sleep(200);
			flipSwap(element, prev);
			prev = element.previousElementSibling;
		}
		let next = element.nextElementSibling;
		while (parseInt(next.id.substr(6)) < id) {
			await sleep(200);
			flipSwap(element, next);
			next = element.nextElementSibling;
		}
	}
	await sleep(500);
	next++;
	displayEvent(next, false);
}

placeBtn.addEventListener("click", place)

displayEvent(0, true);
displayEvent(1, false);
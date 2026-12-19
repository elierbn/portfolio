import { initAvatar } from "./avatar.js";
import { initTimeline } from "./timeline.js";
import { initHomeProjets } from "./home-projets.js";

initAvatar(document.getElementById("avatar"), document.getElementById("cv"), document.getElementById("still"));
initTimeline();
initHomeProjets(document.getElementById("hp-list"));

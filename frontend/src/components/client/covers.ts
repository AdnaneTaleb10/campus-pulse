import blueprint from "../../assets/images/site/blueprint.webp";
import chip from "../../assets/images/site/chip.webp";
import code from "../../assets/images/site/code.webp";
import design from "../../assets/images/site/design.webp";
import earth from "../../assets/images/site/earth.webp";
import editor from "../../assets/images/site/editor.webp";
import engineering from "../../assets/images/site/engineering.webp";
import frontend from "../../assets/images/site/frontend.webp";
import hackathon from "../../assets/images/site/hackathon.webp";
import lab from "../../assets/images/site/lab.webp";
import meeting from "../../assets/images/site/meeting.webp";
import mobile from "../../assets/images/site/mobile.webp";
import photography from "../../assets/images/site/photography.webp";
import plasma from "../../assets/images/site/plasma.webp";
import robot from "../../assets/images/site/robot.webp";
import security from "../../assets/images/site/security.webp";
import servers from "../../assets/images/site/servers.webp";
import study from "../../assets/images/site/study.webp";
import talk from "../../assets/images/site/talk.webp";
import wireframe from "../../assets/images/site/wireframe.webp";
import type { EventCategory, PublicEvent } from "../../types/api";

// The first match wins, so narrower subjects come first.
const SUBJECTS: [RegExp, string][] = [
  [/hackathon|competition|contest/i, hackathon],
  [/solder|circuit|electronic|arduino/i, blueprint],
  [/robot|embedded/i, robot],
  [/paper|reading/i, study],
  [/conference|research day|talk|seminar/i, talk],
  [/neural|machine learning|artificial|\bai\b|data/i, plasma],
  [/capture the flag|\bctf\b/i, security],
  [/security|crypto|accounts/i, chip],
  [/photo/i, photography],
  [/mobile|android|ios\b/i, mobile],
  [/\bapi|server|database|backend/i, servers],
  [/react|web|frontend/i, frontend],
  [/\bgit\b|open source/i, code],
  [/software|develop|programming/i, editor],
  [/\bui\b|\bux\b|interface|usable/i, wireframe],
  [/design|media|visual/i, design],
  [/research|science|innovation/i, lab],
  [/engineering|mechanic/i, engineering],
  [/marketing|communication|community/i, meeting],
];

const CATEGORIES: Record<EventCategory, string> = {
  Frontend: frontend,
  Backend: servers,
  "UI/UX": wireframe,
  Design: design,
  Photography: photography,
  "Mobile Development": mobile,
  Cybersecurity: security,
};

const matching = (text: string) =>
  SUBJECTS.find(([pattern]) => pattern.test(text))?.[1];

export function eventCover(event: Pick<PublicEvent, "title" | "category">) {
  return matching(event.title) ?? CATEGORIES[event.category] ?? earth;
}

export function departmentCover(name: string, description: string | null) {
  return matching(name) ?? matching(description ?? "") ?? earth;
}

// Fills a development database with sample data: npm run db:seed
//
// Safe to run again. A record is added only if it isn't there yet (departments
// by name, members and applications by email, events by title); nothing is
// changed or deleted. Logs and notifications are written only alongside the
// record they describe.
require("dotenv").config();

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed a production database.");
  process.exit(1);
}

const { randomBytes } = require("crypto");
const db = require("./database");
const { passwordProblem, hashPassword } = require("../utils/passwords");

const DOMAIN = "campuspulse.example"; // reserved: no mail can ever be delivered
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

const DEPARTMENTS = {
  ai: [
    "Artificial Intelligence",
    "Machine learning, data science and reading groups on recent research papers.",
  ],
  software: [
    "Software Engineering",
    "Web and mobile development, clean code and open-source projects built together.",
  ],
  security: [
    "Cybersecurity",
    "Network security, cryptography and capture-the-flag practice in a legal lab.",
  ],
  robotics: [
    "Robotics & Embedded Systems",
    "Microcontrollers, sensors and electronics, from first circuit to moving robot.",
  ],
  design: [
    "Design & Media",
    "Interface design, photography and visual communication for science.",
  ],
  // Left without a manager on purpose, to show that state.
  research: [
    "Research & Innovation",
    "Scientific method, academic writing and turning ideas into prototypes.",
  ],
};

// [name, department, options]. Staff accounts have a role.
const MEMBERS = [
  ["Yasmine Cherif", null, { role: "Club Leader", email: "leader" }],
  ["Karim Belkacem", null, { role: "HR", email: "hr" }],
  ["Amina Haddad", "ai", { role: "Department Manager", email: "manager.ai" }],
  ["Rayane Mansouri", "software", { role: "Department Manager", email: "manager.software" }],
  ["Sofiane Brahimi", "security", { role: "Department Manager", email: "manager.security" }],
  ["Lina Bouzid", "robotics", { role: "Department Manager", email: "manager.robotics" }],
  ["Nour Ziani", "design", { role: "Department Manager", email: "manager.design" }],
  ["Ilyes Meziane", "ai"],
  ["Sarah Benyahia", "ai"],
  ["Mehdi Toumi", "ai"],
  ["Farah Kaci", "ai"],
  ["Anis Rahmani", "ai", { inactive: true }],
  ["Hiba Slimani", "software"],
  ["Walid Ferhat", "software"],
  ["Meriem Djebbar", "software"],
  ["Adam Lounis", "software"],
  ["Selma Hamidi", "software"],
  ["Nabil Guerfi", "software", { inactive: true }],
  ["Ines Boukhari", "security"],
  ["Oussama Kebir", "security"],
  ["Lydia Amari", "security"],
  ["Zakaria Nacer", "security", { inactive: true }],
  ["Rania Saadi", "robotics"],
  ["Younes Hadj", "robotics"],
  ["Imane Ferdi", "robotics"],
  ["Bilal Khelifi", "robotics"],
  ["Dounia Sahraoui", "design"],
  ["Ryad Chaoui", "design"],
  ["Kenza Maouche", "design"],
  ["Samy Aissaoui", "research"],
  ["Asma Belaid", "research"],
  ["Tarek Ouali", "research"],
];

// days: relative to the day of seeding.
const EVENTS = [
  ["Introduction to Neural Networks", "ai", "Backend", 9, "14:00", "upcoming", "Computer Science Lab 2", 40,
    "Build a small neural network from scratch in Python, then compare it with a library version. Bring a laptop; basic programming is enough."],
  ["Paper Reading Circle: Attention Models", "ai", "Backend", 23, "16:30", "upcoming", "Library Seminar Room", 25,
    "We read one influential paper together, section by section, and discuss what the experiments really show."],
  ["Data Visualisation for Scientists", "ai", "Design", -34, "14:00", "completed", "Computer Science Lab 1", 35,
    "Choosing the right chart, avoiding misleading scales and preparing figures for a report."],
  ["React for Beginners", "software", "Frontend", 0, "10:00", "ongoing", "Computer Science Lab 1", 45,
    "A hands-on workshop: components, state and fetching data, ending with a small app you can keep improving."],
  ["24-Hour Campus Hackathon", "software", "Mobile Development", 37, "09:00", "upcoming", "Engineering Building, Main Hall", 120,
    "Teams of three to five build a prototype that solves a problem of student life. Mentors from every department will be around."],
  ["REST APIs with Node.js", "software", "Backend", -20, "14:00", "completed", "Computer Science Lab 2", 40,
    "Designing routes, validating input and storing data, with attention to error handling."],
  ["Git and Open Source Evening", "software", "Backend", 16, "17:00", "upcoming", "Innovation Space", 50,
    "Learn branches and pull requests by making a first contribution to one of the club's own repositories."],
  ["Capture the Flag: Beginner Edition", "security", "Cybersecurity", 12, "13:00", "upcoming", "Network Lab", 30,
    "Solve puzzles in web security, cryptography and forensics on machines set up for the purpose. Solo or in pairs."],
  ["Protecting Your Accounts and Data", "security", "Cybersecurity", -48, "15:00", "completed", "Amphitheatre B", 150,
    "An open talk for every student on passwords, phishing and two-factor authentication."],
  ["Arduino Starter Workshop", "robotics", "Backend", 5, "10:00", "upcoming", "Electronics Lab", 24,
    "Read a sensor, drive a motor and understand every wire on the board. Kits are lent for the session."],
  ["Line-Follower Robot Challenge", "robotics", "Backend", 51, "09:30", "upcoming", "Sports Hall Annex", 60,
    "Design, program and tune a robot that follows a track. Teams are judged on time and on their explanation."],
  ["Soldering and Circuit Repair", "robotics", "Backend", -9, "14:00", "cancelled", "Electronics Lab", 16,
    "Practical introduction to soldering. Cancelled because the lab is being refurbished."],
  ["Designing Usable Interfaces", "design", "UI/UX", 19, "14:30", "upcoming", "Design Studio", 30,
    "From paper sketch to clickable prototype, tested with real users before the end of the afternoon."],
  ["Photographing Science", "design", "Photography", -13, "11:00", "completed", "Science Faculty Courtyard", 20,
    "Light, framing and macro techniques for documenting experiments and club projects."],
  ["Student Research Day", null, "Design", 30, "09:00", "upcoming", "Amphitheatre A", 200,
    "Members of all departments present their projects as short talks and posters. Open to everyone at the university."],
];

// [name, department, status, days ago, motivation, skills]. An accepted
// applicant is also a member above.
const APPLICATIONS = [
  ["Yacine Boudiaf", "ai", "pending", 1, "I want to understand the mathematics behind machine learning with other people.", "Python, linear algebra"],
  ["Manel Cherfaoui", "software", "pending", 2, "I have followed online courses and would like to work on a real project.", "HTML, CSS, some JavaScript"],
  ["Hichem Larbi", "security", "pending", 3, "I enjoy puzzles and would like to take part in CTF competitions.", "Linux, networking basics"],
  ["Nesrine Tebbal", "design", "pending", 4, "I take photos at university events and want to learn interface design too.", "Photography, Figma"],
  ["Amine Zerrouki", "robotics", "pending", 6, "I built a small weather station at home and want to go further.", "Arduino, C"],
  ["Chaima Ould", "research", "pending", 8, "I am preparing a master's thesis and would like to exchange with others.", "Academic writing, statistics"],
  ["Mehdi Toumi", "ai", "accepted", 62, "I would like to join the paper reading circle.", "Python, NumPy"],
  ["Selma Hamidi", "software", "accepted", 55, "I want to contribute to open-source software.", "Java, Git"],
  ["Imane Ferdi", "robotics", "accepted", 41, "I study electronics and miss practical work.", "Electronics, soldering"],
  ["Asma Belaid", "research", "accepted", 27, "I would like to present a project at a student conference.", "Research methods, LaTeX"],
  ["Fares Mokhtari", "software", "rejected", 38, "I am interested.", "None yet"],
  ["Lotfi Hamdane", "security", "rejected", 24, "I would like access to the network lab for personal projects.", "Networking"],
];

const timestamp = (ms) =>
  new Date(ms).toISOString().slice(0, 19).replace("T", " ");
const localDay = (ms) => {
  const date = new Date(ms);
  const pad = (value) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
const slug = (name) => name.toLowerCase().replace(/\s+/g, ".");

const insert = (table, row) => {
  const columns = Object.keys(row);

  return Number(
    db
      .prepare(
        `INSERT INTO ${table} (${columns.join(", ")})
         VALUES (${columns.map((column) => `@${column}`).join(", ")})`,
      )
      .run(row).lastInsertRowid,
  );
};

const generated = !process.env.SEED_PASSWORD;
const password = process.env.SEED_PASSWORD || randomBytes(9).toString("base64url");
const problem = passwordProblem(password);

if (problem) {
  console.error(`SEED_PASSWORD: ${problem}`);
  process.exit(1);
}

const added = {};
const count = (what) => (added[what] = (added[what] ?? 0) + 1);

// Mirrors logActivity, with a past date and a sample person as the author.
function record(actor, entry, at) {
  const department = entry.departmentId
    ? db
        .prepare("SELECT name FROM departments WHERE id = ?")
        .pluck()
        .get(entry.departmentId)
    : null;
  const created_at = timestamp(at);

  insert("activity_logs", {
    actor_name: actor.username,
    actor_role: actor.role,
    action: entry.action,
    target: entry.target,
    description: entry.description,
    department_id: entry.departmentId ?? null,
    department_name: department,
    created_at,
  });
  notify(
    `${entry.target.split(" ")[0]} ${entry.action.toLowerCase()}`,
    entry.description,
    entry.type ?? "system",
    entry.departmentId ?? null,
    at,
  );
  count("activity_logs");
}

function notify(title, message, type, departmentId, at) {
  const id = insert("notifications", {
    title,
    message,
    type,
    department_id: departmentId,
    created_at: timestamp(at),
  });
  count("notifications");

  // Older ones have been read by the staff who can see them.
  if (now - at < 7 * DAY) return;

  for (const user of Object.values(staff)) {
    const visible =
      user.role !== "Department Manager" || user.departmentId === departmentId;

    if (visible) {
      insert("notification_reads", {
        notification_id: id,
        user_id: user.id,
        read_at: timestamp(at + DAY),
      });
      count("notification_reads");
    }
  }
}

const staff = {};

const seed = db.transaction(() => {
  const roleIds = Object.fromEntries(
    db
      .prepare("SELECT name, id FROM roles")
      .all()
      .map((role) => [role.name, role.id]),
  );
  const departmentIds = {};
  const later = []; // logs wait until every author exists

  for (const [key, [name, description]] of Object.entries(DEPARTMENTS)) {
    const existing = db
      .prepare("SELECT id FROM departments WHERE name = ?")
      .pluck()
      .get(name);

    departmentIds[key] = existing ?? insert("departments", { name, description });

    if (!existing) {
      count("departments");
      later.push(() =>
        record(staff.leader, {
          action: "Created",
          target: `Department #${departmentIds[key]}`,
          description: `Created the department ${name}.`,
          departmentId: departmentIds[key],
        }, now - 120 * DAY),
      );
    }
  }

  let hash;

  MEMBERS.forEach(([name, department, options = {}], index) => {
    const { role, inactive } = options;
    const email = `${options.email ?? slug(name)}@${DOMAIN}`;
    const departmentId = department ? departmentIds[department] : null;
    const application = APPLICATIONS.find(
      (item) => item[0] === name && item[2] === "accepted",
    );
    const joined = application
      ? now - (application[3] - 2) * DAY
      : now - (118 - index * 2) * DAY;

    let member = db
      .prepare("SELECT id, department_id FROM members WHERE email = ?")
      .get(email);
    const isNew = !member;

    if (isNew) {
      member = {
        id: insert("members", {
          full_name: name,
          email,
          phone: `+213 555 ${String(100 + index)} ${String(200 + index * 7)}`,
          department_id: departmentId,
          status: inactive ? "inactive" : "active",
          joined_at: timestamp(joined),
        }),
        department_id: departmentId,
      };
      count("members");
    }

    if (role) {
      let user = db
        .prepare("SELECT id, username FROM users WHERE member_id = ?")
        .get(member.id);

      // Another manager may have taken over the department since.
      const taken =
        role === "Department Manager" &&
        db
          .prepare(
            "SELECT 1 FROM users WHERE role_id = ? AND department_id = ? AND is_active = 1",
          )
          .get(roleIds[role], departmentId);

      if (!user && isNew && !taken) {
        hash ??= hashPassword(password);
        const username = slug(name);

        user = {
          id: insert("users", {
            username: db
              .prepare("SELECT 1 FROM users WHERE username = ?")
              .get(username)
              ? `${username}.sample`
              : username,
            password_hash: hash,
            role_id: roleIds[role],
            member_id: member.id,
            department_id: role === "Department Manager" ? departmentId : null,
            created_at: timestamp(joined),
          }),
          username,
        };
        count("users");
      }

      if (user) {
        staff[role === "Department Manager" ? department : role === "HR" ? "hr" : "leader"] =
          { ...user, role, departmentId };
      }
    }

    // The leader and HR come first, so somebody is there to log the others.
    if (isNew && !application && index > 1) {
      later.push(() =>
        record(staff.hr ?? staff.leader, {
          action: "Created",
          target: `Member #${member.id}`,
          description: `Created the member ${name}.`,
          departmentId,
        }, joined),
      );

      if (inactive) {
        later.push(() =>
          record(staff.hr ?? staff.leader, {
            action: "Updated",
            target: `Member #${member.id}`,
            description: `Deactivated ${name}.`,
            departmentId,
          }, now - (4 + (index % 9)) * DAY),
        );
      }
    }
  });

  // Every log needs an author; without the sample staff there is nobody to sign.
  if (!staff.leader || !staff.hr) {
    throw new Error(
      `The sample accounts leader@${DOMAIN} and hr@${DOMAIN} exist without a login.`,
    );
  }

  for (const [title, department, category, days, time, status, location, capacity, description] of EVENTS) {
    if (db.prepare("SELECT 1 FROM events WHERE title = ?").get(title)) continue;

    const departmentId = department ? departmentIds[department] : null;
    const author = staff[department] ?? staff.leader;
    const createdAt = Math.min(now, now + days * DAY) - (department ? 18 : 10) * DAY;
    const id = insert("events", {
      title,
      description,
      category,
      event_date: `${localDay(now + days * DAY)}T${time}`,
      location,
      capacity,
      status,
      department_id: departmentId,
      created_by: author.id,
      created_at: timestamp(createdAt),
    });

    count("events");
    later.push(() =>
      record(author, {
        action: "Created",
        target: `Event #${id}`,
        description: `Created the event ${title}.`,
        departmentId,
      }, createdAt),
    );

    if (status === "cancelled") {
      later.push(() =>
        record(author, {
          action: "Unpublished",
          target: `Event #${id}`,
          description: `Changed the status of the event ${title} from upcoming to cancelled.`,
          departmentId,
        }, createdAt + 6 * DAY),
      );
    }
  }

  for (const [name, department, status, days, motivation, skills] of APPLICATIONS) {
    const email = `${slug(name)}@${DOMAIN}`;

    if (db.prepare("SELECT 1 FROM applications WHERE email = ?").get(email)) {
      continue;
    }

    const departmentId = departmentIds[department];
    const reviewed = status !== "pending";
    const reviewedAt = now - (days - 2) * DAY;
    const id = insert("applications", {
      full_name: name,
      email,
      phone: null,
      department_id: departmentId,
      answers: JSON.stringify({ motivation, skills }),
      status,
      reviewed_by: reviewed ? staff.hr.id : null,
      submitted_at: timestamp(now - days * DAY),
      reviewed_at: reviewed ? timestamp(reviewedAt) : null,
    });

    count("applications");
    later.push(() =>
      notify(
        "New membership application",
        `${name} submitted an application.`,
        "application",
        departmentId,
        now - days * DAY,
      ),
    );

    if (reviewed) {
      const action = status === "accepted" ? "Accepted" : "Rejected";

      later.push(() =>
        record(staff.hr, {
          action,
          target: `Application #${id}`,
          description: `${action} the application of ${name}.`,
          departmentId,
          type: "application",
        }, reviewedAt),
      );
    }
  }

  later.forEach((write) => write());
});

try {
  seed();

  const summary = Object.entries(added);

  console.log(
    summary.length
      ? `Added ${summary.map(([table, n]) => `${n} ${table}`).join(", ")}.`
      : "Everything is already there; nothing was added.",
  );

  if (added.users) {
    console.log(
      `\nSample staff: leader@${DOMAIN}, hr@${DOMAIN}, manager.ai@${DOMAIN}, ` +
        "manager.software@…, manager.security@…, manager.robotics@…, manager.design@…",
    );
    console.log(
      generated
        ? `Password for all of them, shown only now: ${password}`
        : "Their password is SEED_PASSWORD from your .env file.",
    );
  }
} catch (err) {
  console.error("Nothing was added:", err.message);
  process.exitCode = 1;
} finally {
  db.close();
}

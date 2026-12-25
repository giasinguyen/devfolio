// `id` matches the `tech` list in projects.js. A project that lists the id in `teamTech`
// uses the technology, but a teammate did most of that work.
export const skillGroups = [
  {
    name: 'Backend',
    skills: [
      { id: 'java', name: 'Java', use: 'My main language, from desktop apps to web services' },
      { id: 'spring', name: 'Spring Boot', use: 'REST APIs, validation and data access with JPA' },
      { id: 'security', name: 'Spring Security', use: 'JWT sign-in, roles and permission checks' },
      { id: 'websocket', name: 'WebSocket / STOMP', use: 'Messages, typing indicators and read receipts' },
      { id: 'nestjs', name: 'NestJS', use: 'Group, payment and notification services' },
      { id: 'node', name: 'Node.js / Express', use: 'A small shop API' },
      { id: 'fastapi', name: 'FastAPI', use: 'AI services my teammates led' },
    ],
  },
  {
    name: 'Data',
    skills: [
      { id: 'postgresql', name: 'PostgreSQL', use: 'Users, orders, groups and payments' },
      { id: 'mysql', name: 'MySQL / MariaDB', use: 'Shop and snippet data' },
      { id: 'sqlserver', name: 'SQL Server', use: 'Reservations and bills in a desktop app' },
      { id: 'mongodb', name: 'MongoDB', use: 'Messages, lesson content and notifications' },
      { id: 'redis', name: 'Redis', use: 'Rate limits, cached lists and presence' },
    ],
  },
  {
    name: 'Between services',
    skills: [
      { id: 'kafka', name: 'Kafka', use: 'Events, an outbox and handling repeats once' },
      { id: 'keycloak', name: 'Keycloak', use: 'Sign-in, roles and token checks on API routes' },
      { id: 'kong', name: 'Kong', use: 'One entry point with per-user limits' },
    ],
  },
  {
    name: 'Frontend and mobile',
    skills: [
      { id: 'react', name: 'React', use: 'Every web interface on this page' },
      { id: 'nuxt', name: 'Vue / Nuxt', use: 'The member app at ACCESSTRADE' },
      { id: 'nextjs', name: 'Next.js', use: 'Learner, lecturer and store apps' },
      { id: 'typescript', name: 'TypeScript', use: 'Web clients and NestJS services' },
      { id: 'reactnative', name: 'React Native', use: 'Chat, polls and calls on mobile' },
      { id: 'javafx', name: 'JavaFX', use: 'Restaurant desktop screens' },
      { id: 'threejs', name: 'Three.js', use: 'The desk scene, with React Three Fiber' },
      { id: 'motion', name: 'GSAP / Framer Motion', use: 'Scroll-driven camera and small transitions' },
    ],
  },
  {
    name: 'Shipping',
    skills: [
      { id: 'docker', name: 'Docker', use: 'Local stacks and deployed services' },
      { id: 'aws', name: 'AWS EC2 / S3', use: 'Hosting, and file and video storage' },
      { id: 'cicd', name: 'CI/CD', use: 'Jenkins at work, GitHub Actions and GitLab CI elsewhere' },
      { id: 'testing', name: 'Automated tests', use: 'Integration tests in Java, Jest, and Playwright in the browser' },
    ],
  },
]

export const skillById = (id) => skillGroups.flatMap((g) => g.skills).find((s) => s.id === id)

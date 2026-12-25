export const profile = {
  name: 'Nguyễn Trần Gia Sĩ',
  shortName: 'Gia Sĩ',
  handle: 'giasinguyen',
  title: 'Software Developer',
  level: 'Fresher / Junior',
  city: 'Ho Chi Minh City, Vietnam',
  email: 'giasinguyentran@gmail.com',
  github: 'https://github.com/giasinguyen',
  linkedin: 'https://linkedin.com/in/giasinguyen',
}

// Set `chibi` to an image path (for example '/media/chibi.webp') to show the Photo / Chibi switch.
export const portraits = {
  photo: { src: '/media/portrait-960.webp', small: '/media/portrait-480.webp', alt: 'Gia Sĩ in a white polo shirt and sunglasses, standing in a flower garden' },
  chibi: null,
}

export const jobs = [
  {
    id: 'accesstrade',
    company: 'ACCESSTRADE Global',
    href: 'https://accesstrade.global',
    logo: '/media/logos/accesstrade.webp',
    wideLogo: true,
    title: 'Software Developer',
    period: 'Jun 2026 to now',
    since: 'Since Jun 2026',
    start: '2026-06',
    about: 'ACCESSTRADE runs an affiliate marketing network across Japan and Southeast Asia.',
    points: [
      'Build Java and Spring Boot services, from the API contract to the database.',
      'Build the web screens in front of them: a member app, a staff console and a partner portal.',
      'Take the account from a verified Keycloak token, so a request can only act for the person who sent it.',
      'Set time limits on databases, caches and other services, with a saved copy or a clear error when one fails.',
      'Write integration tests for the awkward cases: expired tokens, duplicates and outages.',
      'Look after pull request checks in Jenkins.',
    ],
    caseStudy: '/work/accesstrade',
    main: true,
  },
  {
    id: 'pace',
    company: 'Pace Training',
    href: 'https://pace.training',
    logo: '/media/logos/pace.webp',
    title: 'Software Developer',
    period: 'Aug 2026 to now',
    since: 'Since Aug 2026',
    start: '2026-08',
    about: 'Pace makes software for gyms, studios and coaches, including the member apps that clubs give to their clients.',
    points: [
      'Work on how clients choose training sessions and how coaches review those requests, for Active Fox, ROAR and Ikizen Grand.',
    ],
    products: [
      { name: 'Active Fox', logo: '/media/logos/active-fox.webp', href: 'https://apps.apple.com/vn/app/active-fox/id6793231893' },
      { name: 'Ikizen Grand', logo: '/media/logos/ikizen-grand.webp', href: 'https://apps.apple.com/vn/app/ikizen-grand/id6849754739' },
    ],
    caseStudy: '/work/pace',
  },
]

export const education = {
  school: 'Industrial University of Ho Chi Minh City',
  logo: '/media/logos/iuh.webp',
  degree: 'Software Engineering, final year',
  period: '2022 to now',
  points: [
    'Graduation project: CodeMentor, built by a team of two.',
    'Academic Excellence Scholarship in 2022, 2023 and 2024.',
  ],
}

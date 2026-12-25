export const profile = {
  name: 'Nguyễn Trần Gia Sĩ',
  shortName: 'Gia Sĩ',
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
    id: 'pace',
    company: 'Pace Training',
    href: 'https://pace.training',
    logo: '/media/logos/pace.webp',
    title: 'Software Developer',
    period: 'Aug 2026 to now',
    since: 'since Aug 2026',
    about: 'Pace makes software for gyms, studios and coaches, including the member apps that clubs give to their clients.',
    points: [
      'Work on how clients choose training sessions and how coaches review those requests.',
      'Work across the club products Active Fox, ROAR and Ikizen Grand, each with its own members and rules.',
    ],
    products: [
      { name: 'Active Fox', logo: '/media/logos/active-fox.webp', href: 'https://apps.apple.com/vn/app/active-fox/id6793231893' },
      { name: 'Ikizen Grand', logo: '/media/logos/ikizen-grand.webp', href: 'https://apps.apple.com/vn/app/ikizen-grand/id6849754739' },
    ],
    caseStudy: '/work/pace',
  },
  {
    id: 'accesstrade',
    company: 'ACCESSTRADE Global',
    href: 'https://accesstrade.global',
    logo: '/media/logos/accesstrade.webp',
    wideLogo: true,
    title: 'Software Developer',
    period: 'Jun 2026 to now',
    since: 'since Jun 2026',
    about: 'ACCESSTRADE runs an affiliate marketing network across Japan and Southeast Asia.',
    points: [
      'Build Java and Spring Boot services, and the web screens that use them.',
      'Check Keycloak tokens on API routes so a request can only act for the account it belongs to.',
      'Handle slow or missing dependencies with timeouts, cached fallbacks and clear errors.',
      'Write integration tests and keep the Jenkins checks on pull requests useful.',
    ],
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

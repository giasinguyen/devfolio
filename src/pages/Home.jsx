import Contact from '../components/Contact'
import Experience from '../components/Experience'
import Hero from '../components/Hero'
import Profile from '../components/Profile'
import SelectedWork from '../components/SelectedWork'
import SkillsAndProjects from '../components/SkillsAndProjects'
import { usePageMeta } from '../components/usePageMeta'
import { profile } from '../data/profile'
import Lab from '../lab/Lab'

export default function Home() {
  usePageMeta(`${profile.name} — ${profile.title}`, 'Nguyễn Trần Gia Sĩ is a software developer in Ho Chi Minh City at ACCESSTRADE Global who builds web and mobile applications with Java, Spring Boot and React.')
  return (
    <>
      <Hero />
      <SelectedWork />
      <Lab />
      <Experience />
      <SkillsAndProjects />
      <Profile />
      <Contact />
    </>
  )
}
